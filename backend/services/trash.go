package services

import (
	"fmt"
	"os"
	"path/filepath"
	"time"
)

const trashDir = ".trash"

// GetTrashPath returns the trash path for a given file
func GetTrashPath(originalPath string) string {
	homeDir, _ := os.UserHomeDir()
	trashBase := filepath.Join(homeDir, trashDir)
	
	// Create a unique name to avoid conflicts
	timestamp := time.Now().Format("20060102_150405")
	fileName := filepath.Base(originalPath)
	trashName := fmt.Sprintf("%s_%s", timestamp, fileName)
	
	return filepath.Join(trashBase, trashName)
}

// RestoreFromTrash restores a file from trash to its original location or a new location
func RestoreFromTrash(trashPath, originalPath string) error {
	if err := ValidatePath(trashPath); err != nil {
		return err
	}
	if err := ValidatePath(originalPath); err != nil {
		return err
	}

	// Ensure the original directory exists
	if err := os.MkdirAll(filepath.Dir(originalPath), 0755); err != nil {
		return err
	}

	// Move file back from trash
	if err := os.Rename(trashPath, originalPath); err != nil {
		return err
	}

	LogActivity("restore", trashPath, map[string]interface{}{
		"originalPath": originalPath,
		"timestamp":    time.Now(),
	})

	return nil
}

// EmptyTrash permanently deletes all files in trash
func EmptyTrash() error {
	homeDir, _ := os.UserHomeDir()
	trashBase := filepath.Join(homeDir, trashDir)
	
	// Remove all files in trash
	if err := os.RemoveAll(trashBase); err != nil {
		return err
	}

	// Recreate empty trash directory
	if err := os.MkdirAll(trashBase, 0755); err != nil {
		return err
	}

	LogActivity("empty_trash", trashBase, map[string]interface{}{
		"timestamp": time.Now(),
	})

	return nil
}

// GetTrashSize returns the total size of files in trash
func GetTrashSize() (int64, error) {
	homeDir, _ := os.UserHomeDir()
	trashBase := filepath.Join(homeDir, trashDir)
	
	var totalSize int64
	
	err := filepath.Walk(trashBase, func(path string, info os.FileInfo, err error) error {
		if err != nil {
			return nil // Skip files we can't access
		}
		if !info.IsDir() {
			totalSize += info.Size()
		}
		return nil
	})

	return totalSize, err
}