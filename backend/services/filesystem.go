package services

import (
	"filemanager/models"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
	"time"
)

// ValidatePath ensures the path is safe and within allowed bounds
func ValidatePath(path string) error {
	// Clean the path
	cleanPath := filepath.Clean(path)
	
	// Check for path traversal attempts
	if strings.Contains(cleanPath, "..") {
		return fmt.Errorf("path traversal detected")
	}
	
	// Ensure the path is absolute
	if !filepath.IsAbs(cleanPath) {
		return fmt.Errorf("path must be absolute")
	}
	
	return nil
}

// ListDirectory returns all files and directories in the given path
func ListDirectory(path string) ([]models.FileInfo, error) {
	if err := ValidatePath(path); err != nil {
		return nil, err
	}

	entries, err := os.ReadDir(path)
	if err != nil {
		return nil, err
	}

	var files []models.FileInfo
	for _, entry := range entries {
		info, err := entry.Info()
		if err != nil {
			continue
		}

		fileInfo := models.FileInfo{
			Name:        entry.Name(),
			Path:        filepath.Join(path, entry.Name()),
			IsDir:       entry.IsDir(),
			Size:        info.Size(),
			ModTime:     info.ModTime(),
			Permissions: info.Mode().String(),
		}

		if !entry.IsDir() {
			fileInfo.Extension = filepath.Ext(entry.Name())
		}

		files = append(files, fileInfo)
	}

	return files, nil
}

// CreateDirectory creates a new directory
func CreateDirectory(path string) error {
	if err := ValidatePath(path); err != nil {
		return err
	}

	err := os.Mkdir(path, 0755)
	if err != nil {
		return err
	}

	LogActivity("create_folder", path, map[string]interface{}{
		"timestamp": time.Now(),
	})

	return nil
}

// CopyFile copies a file from source to destination
func CopyFile(src, dst string) error {
	if err := ValidatePath(src); err != nil {
		return err
	}
	if err := ValidatePath(dst); err != nil {
		return err
	}

	sourceFile, err := os.Open(src)
	if err != nil {
		return err
	}
	defer sourceFile.Close()

	destFile, err := os.Create(dst)
	if err != nil {
		return err
	}
	defer destFile.Close()

	_, err = io.Copy(destFile, sourceFile)
	if err != nil {
		return err
	}

	// Copy file permissions
	sourceInfo, err := os.Stat(src)
	if err != nil {
		return err
	}
	err = os.Chmod(dst, sourceInfo.Mode())
	if err != nil {
		return err
	}

	LogActivity("copy", src, map[string]interface{}{
		"destination": dst,
		"timestamp":   time.Now(),
	})

	return nil
}

// MoveFile moves a file from source to destination
func MoveFile(src, dst string) error {
	if err := ValidatePath(src); err != nil {
		return err
	}
	if err := ValidatePath(dst); err != nil {
		return err
	}

	err := os.Rename(src, dst)
	if err != nil {
		// If rename fails (e.g., cross-device), try copy and delete
		if err := CopyFile(src, dst); err != nil {
			return err
		}
		if err := os.Remove(src); err != nil {
			return err
		}
	}

	LogActivity("move", src, map[string]interface{}{
		"destination": dst,
		"timestamp":   time.Now(),
	})

	// Add to undo history
	AddUndoHistory("move", src, dst, nil)

	return nil
}

// DeleteFile deletes a file (moves to trash)
func DeleteFile(path string) error {
	if err := ValidatePath(path); err != nil {
		return err
	}

	// Move to trash instead of permanent delete
	trashPath := GetTrashPath(path)
	if err := os.MkdirAll(filepath.Dir(trashPath), 0755); err != nil {
		return err
	}

	if err := os.Rename(path, trashPath); err != nil {
		return err
	}

	LogActivity("delete", path, map[string]interface{}{
		"trashPath": trashPath,
		"timestamp": time.Now(),
	})

	// Add to undo history
	AddUndoHistory("delete", path, trashPath, nil)

	return nil
}

// RenameFile renames a file
func RenameFile(oldPath, newName string) error {
	if err := ValidatePath(oldPath); err != nil {
		return err
	}

	dir := filepath.Dir(oldPath)
	newPath := filepath.Join(dir, newName)

	if err := ValidatePath(newPath); err != nil {
		return err
	}

	err := os.Rename(oldPath, newPath)
	if err != nil {
		return err
	}

	LogActivity("rename", oldPath, map[string]interface{}{
		"newPath":   newPath,
		"timestamp": time.Now(),
	})

	// Add to undo history
	AddUndoHistory("rename", oldPath, newPath, nil)

	return nil
}

// SearchFiles searches for files matching the query
func SearchFiles(rootPath, query string, maxDepth int) ([]models.FileInfo, error) {
	if err := ValidatePath(rootPath); err != nil {
		return nil, err
	}

	var results []models.FileInfo
	query = strings.ToLower(query)

	err := filepath.Walk(rootPath, func(path string, info os.FileInfo, err error) error {
		if err != nil {
			return nil // Skip files we can't access
		}

		// Check depth
		relPath, _ := filepath.Rel(rootPath, path)
		depth := strings.Count(relPath, string(os.PathSeparator))
		if maxDepth > 0 && depth > maxDepth {
			return nil
		}

		// Check if name matches query
		if strings.Contains(strings.ToLower(info.Name()), query) {
			fileInfo := models.FileInfo{
				Name:        info.Name(),
				Path:        path,
				IsDir:       info.IsDir(),
				Size:        info.Size(),
				ModTime:     info.ModTime(),
				Permissions: info.Mode().String(),
			}

			if !info.IsDir() {
				fileInfo.Extension = filepath.Ext(info.Name())
			}

			results = append(results, fileInfo)
		}

		return nil
	})

	return results, err
}