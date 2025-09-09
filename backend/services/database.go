package services

import (
	"database/sql"
	"encoding/json"
	"filemanager/models"
	"time"

	_ "github.com/mattn/go-sqlite3"
)

var db *sql.DB

func InitDatabase() (*sql.DB, error) {
	var err error
	db, err = sql.Open("sqlite3", "./filemanager.db")
	if err != nil {
		return nil, err
	}

	// Create tables
	queries := []string{
		`CREATE TABLE IF NOT EXISTS activity_logs (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			action TEXT NOT NULL,
			path TEXT NOT NULL,
			timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
			metadata TEXT
		)`,
		`CREATE TABLE IF NOT EXISTS undo_history (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			action TEXT NOT NULL,
			original_path TEXT NOT NULL,
			target_path TEXT,
			timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
			data BLOB
		)`,
		`CREATE TABLE IF NOT EXISTS user_preferences (
			key TEXT PRIMARY KEY,
			value TEXT NOT NULL
		)`,
	}

	for _, query := range queries {
		if _, err := db.Exec(query); err != nil {
			return nil, err
		}
	}

	// Insert default preferences if not exist
	defaultPrefs := models.UserPreferences{
		ViewMode:        "list",
		ShowHiddenFiles: false,
		SortBy:          "name",
		SortOrder:       "asc",
		Theme:           "light",
	}

	if err := SavePreferences(defaultPrefs); err != nil {
		return nil, err
	}

	return db, nil
}

func LogActivity(action, path string, metadata map[string]interface{}) error {
	metadataJSON, err := json.Marshal(metadata)
	if err != nil {
		return err
	}

	_, err = db.Exec(
		"INSERT INTO activity_logs (action, path, metadata) VALUES (?, ?, ?)",
		action, path, string(metadataJSON),
	)
	return err
}

func GetActivityLogs(limit, offset int) ([]models.ActivityLog, error) {
	rows, err := db.Query(
		"SELECT id, action, path, timestamp, metadata FROM activity_logs ORDER BY timestamp DESC LIMIT ? OFFSET ?",
		limit, offset,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var logs []models.ActivityLog
	for rows.Next() {
		var log models.ActivityLog
		var metadataStr string
		
		err := rows.Scan(&log.ID, &log.Action, &log.Path, &log.Timestamp, &metadataStr)
		if err != nil {
			continue
		}

		if metadataStr != "" {
			json.Unmarshal([]byte(metadataStr), &log.Metadata)
		}
		logs = append(logs, log)
	}

	return logs, nil
}

func AddUndoHistory(action, originalPath, targetPath string, data []byte) error {
	_, err := db.Exec(
		"INSERT INTO undo_history (action, original_path, target_path, data) VALUES (?, ?, ?, ?)",
		action, originalPath, targetPath, data,
	)
	return err
}

func GetLastUndoAction() (*models.UndoHistory, error) {
	var undo models.UndoHistory
	err := db.QueryRow(
		"SELECT id, action, original_path, target_path, timestamp, data FROM undo_history ORDER BY timestamp DESC LIMIT 1",
	).Scan(&undo.ID, &undo.Action, &undo.OriginalPath, &undo.TargetPath, &undo.Timestamp, &undo.Data)
	
	if err == sql.ErrNoRows {
		return nil, nil
	}
	return &undo, err
}

func SavePreferences(prefs models.UserPreferences) error {
	tx, err := db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// Save each preference as a key-value pair
	preferences := map[string]interface{}{
		"viewMode":        prefs.ViewMode,
		"showHiddenFiles": prefs.ShowHiddenFiles,
		"sortBy":          prefs.SortBy,
		"sortOrder":       prefs.SortOrder,
		"theme":           prefs.Theme,
	}

	for key, value := range preferences {
		valueStr, _ := json.Marshal(value)
		_, err := tx.Exec(
			"INSERT OR REPLACE INTO user_preferences (key, value) VALUES (?, ?)",
			key, string(valueStr),
		)
		if err != nil {
			return err
		}
	}

	return tx.Commit()
}

func GetPreferences() (models.UserPreferences, error) {
	var prefs models.UserPreferences
	rows, err := db.Query("SELECT key, value FROM user_preferences")
	if err != nil {
		return prefs, err
	}
	defer rows.Close()

	prefMap := make(map[string]string)
	for rows.Next() {
		var key, value string
		if err := rows.Scan(&key, &value); err != nil {
			continue
		}
		prefMap[key] = value
	}

	// Parse preferences
	if val, ok := prefMap["viewMode"]; ok {
		json.Unmarshal([]byte(val), &prefs.ViewMode)
	}
	if val, ok := prefMap["showHiddenFiles"]; ok {
		json.Unmarshal([]byte(val), &prefs.ShowHiddenFiles)
	}
	if val, ok := prefMap["sortBy"]; ok {
		json.Unmarshal([]byte(val), &prefs.SortBy)
	}
	if val, ok := prefMap["sortOrder"]; ok {
		json.Unmarshal([]byte(val), &prefs.SortOrder)
	}
	if val, ok := prefMap["theme"]; ok {
		json.Unmarshal([]byte(val), &prefs.Theme)
	}

	return prefs, nil
}