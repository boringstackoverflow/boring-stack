package main

import "testing"

func TestIssueNavigationSkipsDrafts(t *testing.T) {
	first := &Issue{Slug: "first"}
	last := &Issue{Slug: "last"}
	draft := &Issue{Slug: "preview", Draft: true}
	got := linkIssues([]*Issue{last, draft, first})
	if len(got) != 2 || got[0] != last || got[1] != first {
		t.Fatalf("archive = %+v, want only published issues, newest first", got)
	}
	if last.Older != first || first.Newer != last || first.Older != nil || last.Newer != nil {
		t.Fatal("navigation should link neighbors and stop at the ends")
	}
}
