package models

import (
	"time"
)

type FileInfo struct {
	Name        string    `json:"name"`
	Path        string    `json:"path"`
	IsDir       bool      `json:"isDir"`
	Size        int64     `json:"size"`
	ModTime     time.Time `json:"modTime"`
	Extension   string    `json:"extension,omitempty"`
	Permissions string    `json:"permissions"`
}

type ActivityLog struct {
	ID        int64                  `json:"id"`
	Action    string                 `json:"action"`
	Path      string                 `json:"path"`
	Timestamp time.Time              `json:"timestamp"`
	Metadata  map[string]interface{} `json:"metadata,omitempty"`
}

type UndoHistory struct {
	ID           int64     `json:"id"`
	Action       string    `json:"action"`
	OriginalPath string    `json:"originalPath"`
	TargetPath   string    `json:"targetPath,omitempty"`
	Timestamp    time.Time `json:"timestamp"`
	Data         []byte    `json:"data,omitempty"`
}

type UserPreferences struct {
	ViewMode        string `json:"viewMode"`        // "list" or "grid"
	ShowHiddenFiles bool   `json:"showHiddenFiles"`
	SortBy          string `json:"sortBy"`          // "name", "size", "date"
	SortOrder       string `json:"sortOrder"`       // "asc" or "desc"
	Theme           string `json:"theme"`           // "light" or "dark"
}

type FileOperation struct {
	Source      string `json:"source"`
	Destination string `json:"destination,omitempty"`
	Operation   string `json:"operation"`
}

type SearchRequest struct {
	Path    string `json:"path"`
	Query   string `json:"query"`
	MaxDepth int   `json:"maxDepth,omitempty"`
}