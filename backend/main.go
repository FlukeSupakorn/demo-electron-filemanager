package main

import (
	"filemanager/handlers"
	"filemanager/services"
	"log"
	"os"
	"os/signal"
	"syscall"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
)

func main() {
	// Initialize services
	db, err := services.InitDatabase()
	if err != nil {
		log.Fatal("Failed to initialize database:", err)
	}
	defer db.Close()

	// Initialize file watcher
	watcher := services.NewFileWatcher()
	defer watcher.Close()

	// Create Fiber app
	app := fiber.New(fiber.Config{
		ErrorHandler: func(c *fiber.Ctx, err error) error {
			code := fiber.StatusInternalServerError
			message := "Internal Server Error"

			if e, ok := err.(*fiber.Error); ok {
				code = e.Code
				message = e.Message
			}

			return c.Status(code).JSON(fiber.Map{
				"error":   true,
				"message": message,
			})
		},
	})

	// Middleware
	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: "http://localhost:5173",
		AllowHeaders: "Origin, Content-Type, Accept",
		AllowMethods: "GET, POST, PUT, DELETE, OPTIONS",
	}))

	// Routes
	api := app.Group("/api")

	// File system routes
	api.Get("/files", handlers.ListFiles)
	api.Get("/files/content", handlers.ReadFile)
	api.Post("/files/create-folder", handlers.CreateFolder)
	api.Post("/files/copy", handlers.CopyFile)
	api.Post("/files/move", handlers.MoveFile)
	api.Delete("/files/delete", handlers.DeleteFile)
	api.Put("/files/rename", handlers.RenameFile)
	api.Post("/files/trash", handlers.MoveToTrash)
	api.Post("/files/restore", handlers.RestoreFromTrash)
	api.Get("/files/search", handlers.SearchFiles)

	// Settings routes
	api.Get("/settings", handlers.GetSettings)
	api.Put("/settings", handlers.UpdateSettings)

	// Activity log routes
	api.Get("/logs", handlers.GetActivityLogs)

	// Graceful shutdown
	c := make(chan os.Signal, 1)
	signal.Notify(c, os.Interrupt, syscall.SIGTERM)

	go func() {
		<-c
		log.Println("Gracefully shutting down...")
		_ = app.Shutdown()
	}()

	// Start server
	log.Println("File Manager backend starting on :8080")
	if err := app.Listen(":8080"); err != nil {
		log.Fatal(err)
	}
}