package main

import (
	"archive/zip"
	"bytes"
	"flag"
	"os"
	"path/filepath"
	"testing"
	"time"
)

var updateStarter = flag.Bool("update-starter", false, "refresh the public starter ZIP")

// The download is a snapshot of the real CLI output. Using the same renderer
// means a template change cannot silently leave the site's example behind.
// Store files verbatim so different Go deflate versions produce identical bytes.
func TestStarterDownload(t *testing.T) {
	const name = "myapp"
	files, err := renderProject(projectConfig{Name: name, Module: name, Date: "on project creation"})
	if err != nil {
		t.Fatal(err)
	}
	root := filepath.Join("..", "..")
	license, err := os.ReadFile(filepath.Join(root, "LICENSE"))
	if err != nil {
		t.Fatal(err)
	}
	files = append(files, outputFile{Path: "LICENSE", Mode: 0o644, Data: license})

	var buf bytes.Buffer
	archive := zip.NewWriter(&buf)
	for _, file := range files {
		header := &zip.FileHeader{Name: name + "/" + file.Path, Method: zip.Store, Modified: time.Date(1980, 1, 1, 0, 0, 0, 0, time.UTC)}
		header.SetMode(file.Mode)
		dst, err := archive.CreateHeader(header)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := dst.Write(file.Data); err != nil {
			t.Fatal(err)
		}
	}
	if err := archive.Close(); err != nil {
		t.Fatal(err)
	}
	path := filepath.Join(root, "docs", "assets", "myapp.zip")
	if *updateStarter {
		if err := os.WriteFile(path, buf.Bytes(), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	got, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(got, buf.Bytes()) {
		t.Error("starter download is out of date. Run make starter and commit docs/assets/myapp.zip")
	}
}
