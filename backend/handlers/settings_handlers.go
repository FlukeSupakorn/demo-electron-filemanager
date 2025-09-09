package handlers

import (
	"filemanager/models"
	"filemanager/services"

	"github.com/gofiber/fiber/v2"
)

// GetSettings returns user preferences
func GetSettings(c *fiber.Ctx) error {
	prefs, err := services.GetPreferences()
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(prefs)
}

// UpdateSettings updates user preferences
func UpdateSettings(c *fiber.Ctx) error {
	var prefs models.UserPreferences
	if err := c.BodyParser(&prefs); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "invalid request body",
		})
	}

	if err := services.SavePreferences(prefs); err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "settings updated successfully",
	})
}

// GetActivityLogs returns activity logs
func GetActivityLogs(c *fiber.Ctx) error {
	limit := c.QueryInt("limit", 50)
	offset := c.QueryInt("offset", 0)

	logs, err := services.GetActivityLogs(limit, offset)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"logs":   logs,
		"limit":  limit,
		"offset": offset,
	})
}