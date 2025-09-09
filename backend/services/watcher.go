package services

import (
	"log"
	"path/filepath"

	"github.com/fsnotify/fsnotify"
)

type FileWatcher struct {
	watcher   *fsnotify.Watcher
	callbacks map[string]func(fsnotify.Event)
}

func NewFileWatcher() *FileWatcher {
	watcher, err := fsnotify.NewWatcher()
	if err != nil {
		log.Fatal(err)
	}

	fw := &FileWatcher{
		watcher:   watcher,
		callbacks: make(map[string]func(fsnotify.Event)),
	}

	// Start watching for events
	go fw.watchEvents()

	return fw
}

func (fw *FileWatcher) watchEvents() {
	for {
		select {
		case event, ok := <-fw.watcher.Events:
			if !ok {
				return
			}
			
			// Call registered callbacks for the directory
			dir := filepath.Dir(event.Name)
			if callback, exists := fw.callbacks[dir]; exists {
				callback(event)
			}

		case err, ok := <-fw.watcher.Errors:
			if !ok {
				return
			}
			log.Println("Watcher error:", err)
		}
	}
}

func (fw *FileWatcher) AddPath(path string, callback func(fsnotify.Event)) error {
	if err := fw.watcher.Add(path); err != nil {
		return err
	}
	fw.callbacks[path] = callback
	return nil
}

func (fw *FileWatcher) RemovePath(path string) error {
	if err := fw.watcher.Remove(path); err != nil {
		return err
	}
	delete(fw.callbacks, path)
	return nil
}

func (fw *FileWatcher) Close() error {
	return fw.watcher.Close()
}

// GetWatchedPaths returns all currently watched paths
func (fw *FileWatcher) GetWatchedPaths() []string {
	paths := make([]string, 0, len(fw.callbacks))
	for path := range fw.callbacks {
		paths = append(paths, path)
	}
	return paths
}