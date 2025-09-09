package handlers

import (
	"filemanager/models"
	"filemanager/services"
	"path/filepath"

	"github.com/gofiber/fiber/v2"
)

// ListFiles returns files in a directory
func ListFiles(c *fiber.Ctx) error {
	path := c.Query("path", "")
	if path == "" {
		homeDir, _ := filepath.Abs(".")
		path = homeDir
	}

	files, err := services.ListDirectory(path)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"path":  path,
		"files": files,
	})
}

// ReadFile returns the content of a file
func ReadFile(c *fiber.Ctx) error {
	path := c.Query("path")
	if path == "" {
		return c.Status(400).JSON(fiber.Map{
			"error": "path parameter is required",
		})
	}

	if err := services.ValidatePath(path); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.SendFile(path)
}

// CreateFolder creates a new directory
func CreateFolder(c *fiber.Ctx) error {
	var req struct {
		Path string `json:"path"`
	}

	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "invalid request body",
		})
	}

	if err := services.CreateDirectory(req.Path); err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "folder created successfully",
	})
}

// CopyFile copies a file or directory
func CopyFile(c *fiber.Ctx) error {
	var req models.FileOperation
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "invalid request body",
		})
	}

	if err := services.CopyFile(req.Source, req.Destination); err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "file copied successfully",
	})
}

// MoveFile moves a file or directory
func MoveFile(c *fiber.Ctx) error {
	var req models.FileOperation
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "invalid request body",
		})
	}

	if err := services.MoveFile(req.Source, req.Destination); err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "file moved successfully",
	})
}

// DeleteFile deletes a file (moves to trash)
func DeleteFile(c *fiber.Ctx) error {
	path := c.Query("path")
	if path == "" {
		return c.Status(400).JSON(fiber.Map{
			"error": "path parameter is required",
		})
	}

	if err := services.DeleteFile(path); err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "file deleted successfully",
	})
}

// RenameFile renames a file or directory
func RenameFile(c *fiber.Ctx) error {
	var req struct {
		Path    string `json:"path"`
		NewName string `json:"newName"`
	}

	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "invalid request body",
		})
	}

	if err := services.RenameFile(req.Path, req.NewName); err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "file renamed successfully",
	})
}

// MoveToTrash moves a file to trash
func MoveToTrash(c *fiber.Ctx) error {
	var req struct {
		Path string `json:"path"`
	}

	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "invalid request body",
		})
	}

	if err := services.DeleteFile(req.Path); err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "file moved to trash",
	})
}

// RestoreFromTrash restores a file from trash
func RestoreFromTrash(c *fiber.Ctx) error {
	var req struct {
		TrashPath    string `json:"trashPath"`
		OriginalPath string `json:"originalPath"`
	}

	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "invalid request body",
		})
	}

	if err := services.RestoreFromTrash(req.TrashPath, req.OriginalPath); err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "file restored successfully",
	})
}

// SearchFiles searches for files
func SearchFiles(c *fiber.Ctx) error {
	var req models.SearchRequest
	req.Path = c.Query("path", ".")
	req.Query = c.Query("query", "")
	req.MaxDepth = c.QueryInt("maxDepth", 5)

	if req.Query == "" {
		return c.Status(400).JSON(fiber.Map{
			"error": "query parameter is required",
		})
	}

	results, err := services.SearchFiles(req.Path, req.Query, req.MaxDepth)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"results": results,
		"count":   len(results),
	})
}