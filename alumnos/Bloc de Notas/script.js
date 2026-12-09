const STORAGE_KEY = "bloc_notas_datos";

// Referencias al DOM
const btnNewNote = document.getElementById("btn-new-note");
const notesListEl = document.getElementById("notes-list");
const emptyStateEl = document.getElementById("empty-state");
const editorContainerEl = document.getElementById("editor-container");
const noteTitleInput = document.getElementById("note-title");
const noteContentInput = document.getElementById("note-content");
const noteDateEl = document.getElementById("note-date");
const saveStatusEl = document.getElementById("save-status");
const btnSave = document.getElementById("btn-save");
const btnDelete = document.getElementById("btn-delete");

// Estado de la aplicación
let notes = loadNotes();
let activeNoteId = notes.length > 0 ? notes[0].id : null;
let statusTimeout = null;

// --- Persistencia en localStorage ---

function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? sortNotesByDate(parsed) : [];
  } catch (error) {
    console.error("Error al leer las notas desde localStorage:", error);
    return [];
  }
}

function persistNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

// --- Utilidades ---

function generateId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function sortNotesByDate(list) {
  return [...list].sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
  );
}

function formatDate(isoString) {
  return new Date(isoString).toLocaleString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function showSaveStatus(message) {
  saveStatusEl.textContent = message;
  clearTimeout(statusTimeout);
  statusTimeout = setTimeout(() => {
    saveStatusEl.textContent = "";
  }, 2000);
}

// --- Operaciones CRUD ---

function createNote() {
  const newNote = {
    id: generateId(),
    title: "",
    content: "",
    updatedAt: new Date().toISOString(),
  };

  notes.unshift(newNote);
  activeNoteId = newNote.id;
  persistNotes();
  renderNotesList();
  renderEditor();
  noteTitleInput.focus();
}

function updateActiveNote(isManualSave = false) {
  const note = notes.find((n) => n.id === activeNoteId);
  if (!note) return;

  note.title = noteTitleInput.value;
  note.content = noteContentInput.value;
  note.updatedAt = new Date().toISOString();

  notes = sortNotesByDate(notes);
  persistNotes();
  renderNotesList();
  noteDateEl.textContent = `Actualizada: ${formatDate(note.updatedAt)}`;
  showSaveStatus(isManualSave ? "Nota guardada" : "Guardado automáticamente");
}

function deleteNote(id) {
  const confirmed = confirm("¿Seguro que quieres eliminar esta nota?");
  if (!confirmed) return;

  notes = notes.filter((n) => n.id !== id);
  persistNotes();

  if (activeNoteId === id) {
    activeNoteId = notes.length > 0 ? notes[0].id : null;
  }

  renderNotesList();
  renderEditor();
}

function selectNote(id) {
  activeNoteId = id;
  renderNotesList();
  renderEditor();
}

// --- Renderizado ---

function renderNotesList() {
  notesListEl.innerHTML = "";

  if (notes.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-list-msg";
    emptyItem.textContent = "Aún no tienes notas guardadas.";
    notesListEl.appendChild(emptyItem);
    return;
  }

  notes.forEach((note) => {
    const li = document.createElement("li");
    li.className = `note-item ${note.id === activeNoteId ? "active" : ""}`;
    li.addEventListener("click", () => selectNote(note.id));

    const infoDiv = document.createElement("div");
    infoDiv.className = "note-item-info";

    const titleEl = document.createElement("div");
    titleEl.className = "note-item-title";
    titleEl.textContent = note.title.trim() || "Sin título";

    const previewEl = document.createElement("div");
    previewEl.className = "note-item-preview";
    previewEl.textContent = note.content.trim() || "Sin contenido...";

    const dateEl = document.createElement("div");
    dateEl.className = "note-item-date";
    dateEl.textContent = formatDate(note.updatedAt);

    infoDiv.append(titleEl, previewEl, dateEl);

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "note-item-delete";
    deleteBtn.title = "Eliminar nota";
    deleteBtn.setAttribute("aria-label", "Eliminar nota");
    deleteBtn.textContent = "×";
    deleteBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      deleteNote(note.id);
    });

    li.append(infoDiv, deleteBtn);
    notesListEl.appendChild(li);
  });
}

function renderEditor() {
  const activeNote = notes.find((n) => n.id === activeNoteId);

  if (!activeNote) {
    editorContainerEl.classList.add("hidden");
    emptyStateEl.classList.remove("hidden");
    return;
  }

  emptyStateEl.classList.add("hidden");
  editorContainerEl.classList.remove("hidden");

  noteTitleInput.value = activeNote.title;
  noteContentInput.value = activeNote.content;
  noteDateEl.textContent = `Actualizada: ${formatDate(activeNote.updatedAt)}`;
  saveStatusEl.textContent = "";
}

// --- Eventos ---

btnNewNote.addEventListener("click", createNote);
noteTitleInput.addEventListener("input", () => updateActiveNote(false));
noteContentInput.addEventListener("input", () => updateActiveNote(false));
btnSave.addEventListener("click", () => updateActiveNote(true));
btnDelete.addEventListener("click", () => {
  if (activeNoteId) deleteNote(activeNoteId);
});

// Inicialización
renderNotesList();
renderEditor();