// Express + SQLite backend for Character Journal
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const dbPath = path.join(__dirname, 'data', 'character_journal.db');
const db = new Database(dbPath);

// Schema setup (idempotent)
db.exec(`
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS characters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sex TEXT,
    race TEXT,
    profession TEXT,
    personality TEXT,
    main_motivation TEXT,
    inner_conflict TEXT,
    strengths TEXT,
    weaknesses TEXT,
    background_hometown TEXT,
    background_class TEXT,
    background_influences TEXT,
    background_past TEXT,
    passions_love TEXT,
    passions_hate TEXT,
    passions_relationships TEXT,
    passions_loss TEXT,
    passions_humor TEXT,
    char_arc_start TEXT,
    char_arc_fate_worse_than_death TEXT,
    char_arc_end TEXT,
    category_id INTEGER REFERENCES categories(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS character_tags (
    character_id INTEGER REFERENCES characters(id) ON DELETE CASCADE,
    tag_id INTEGER REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (character_id, tag_id)
);
`);

// Initialize preset categories (if not exists)
const defaultCategories = [
  'Main Character (Protagonist)',
  'Villian (Antagonist)',
  'Side Character (Deuteragonist)',
  'Minor Character (Tertiary)'
];
defaultCategories.forEach(name => {
  try {
    db.prepare('INSERT INTO categories (name) VALUES (?)').run(name);
  } catch (err) {}
});

// ---------------- CHARACTERS API ----------------

// Create character
app.post('/api/characters', (req, res) => {
  try {
    const c = req.body;
    // Insert character
    const characterStmt = db.prepare(`
      INSERT INTO characters (
        name, sex, race, profession, personality, main_motivation, inner_conflict, strengths, weaknesses,
        background_hometown, background_class, background_influences, background_past,
        passions_love, passions_hate, passions_relationships, passions_loss, passions_humor,
        char_arc_start, char_arc_fate_worse_than_death, char_arc_end, category_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = characterStmt.run(
      c.name, c.sex, c.race, c.profession, c.personality, c.main_motivation, c.inner_conflict, c.strengths, c.weaknesses,
      c.background_hometown, c.background_class, c.background_influences, c.background_past,
      c.passions_love, c.passions_hate, c.passions_relationships, c.passions_loss, c.passions_humor,
      c.char_arc_start, c.char_arc_fate_worse_than_death, c.char_arc_end, c.category_id
    );
    const id = result.lastInsertRowid;
    // Set tags (create new if needed)
    if (Array.isArray(c.tags)) {
      c.tags.forEach(tag => {
        let tagIdRow = db.prepare('SELECT id FROM tags WHERE name = ?').get(tag);
        if (!tagIdRow) {
          const ins = db.prepare('INSERT INTO tags (name) VALUES (?)').run(tag);
          tagIdRow = { id: ins.lastInsertRowid };
        }
        db.prepare('INSERT OR IGNORE INTO character_tags (character_id, tag_id) VALUES (?, ?)').run(id, tagIdRow.id);
      });
    }
    res.json({ id });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Get character by ID (include tags and category)
app.get('/api/characters/:id', (req, res) => {
  const id = req.params.id;
  const char = db.prepare('SELECT c.*, cat.name as category FROM characters c LEFT JOIN categories cat ON c.category_id = cat.id WHERE c.id = ?').get(id);
  if (!char) return res.status(404).json({ error: 'Not found' });
  // Add tags
  const tags = db.prepare('SELECT t.name FROM tags t JOIN character_tags ct ON t.id = ct.tag_id WHERE ct.character_id = ?').all(id).map(r => r.name);
  res.json({ ...char, tags });
});

// List/search characters
app.get('/api/characters', (req, res) => {
  // Query params: name, tag, category_id, limit
  let base = 'SELECT c.*, cat.name as category FROM characters c LEFT JOIN categories cat ON c.category_id = cat.id';
  let filters = [];
  let args = [];
  if (req.query.name) {
    filters.push('c.name LIKE ?');
    args.push(`%${req.query.name}%`);
  }
  if (req.query.category_id) {
    filters.push('c.category_id = ?');
    args.push(req.query.category_id);
  }
  if (req.query.tag) {
    base += ' JOIN character_tags ct ON c.id = ct.character_id JOIN tags t ON t.id = ct.tag_id';
    filters.push('t.name = ?');
    args.push(req.query.tag);
  }
  let query = base;
  if (filters.length) {
    query += ' WHERE ' + filters.join(' AND ');
  }
  query += ' ORDER BY c.updated_at DESC';
  if (req.query.limit) query += ' LIMIT ' + Number(req.query.limit);
  const chars = db.prepare(query).all(...args);
  // Add tags array to each
  const tagStmt = db.prepare('SELECT t.name FROM tags t JOIN character_tags ct ON t.id = ct.tag_id WHERE ct.character_id = ?');
  chars.forEach(c => { c.tags = tagStmt.all(c.id).map(r => r.name); });
  res.json(chars);
});

// Update character (PATCH)
app.patch('/api/characters/:id', (req, res) => {
  try {
    const c = req.body;
    const id = req.params.id;
    // Update fields
    const updateStmt = db.prepare(`
      UPDATE characters SET
        name=?, sex=?, race=?, profession=?, personality=?, main_motivation=?, inner_conflict=?, strengths=?, weaknesses=?,
        background_hometown=?, background_class=?, background_influences=?, background_past=?,
        passions_love=?, passions_hate=?, passions_relationships=?, passions_loss=?, passions_humor=?,
        char_arc_start=?, char_arc_fate_worse_than_death=?, char_arc_end=?, category_id=? , updated_at=datetime('now')
      WHERE id = ?
    `);
    updateStmt.run(
      c.name, c.sex, c.race, c.profession, c.personality, c.main_motivation, c.inner_conflict, c.strengths, c.weaknesses,
      c.background_hometown, c.background_class, c.background_influences, c.background_past,
      c.passions_love, c.passions_hate, c.passions_relationships, c.passions_loss, c.passions_humor,
      c.char_arc_start, c.char_arc_fate_worse_than_death, c.char_arc_end, c.category_id, id
    );
    // Reset tags
    db.prepare('DELETE FROM character_tags WHERE character_id=?').run(id);
    if (Array.isArray(c.tags)) {
      c.tags.forEach(tag => {
        let tagIdRow = db.prepare('SELECT id FROM tags WHERE name = ?').get(tag);
        if (!tagIdRow) {
          const ins = db.prepare('INSERT INTO tags (name) VALUES (?)').run(tag);
          tagIdRow = { id: ins.lastInsertRowid };
        }
        db.prepare('INSERT OR IGNORE INTO character_tags (character_id, tag_id) VALUES (?, ?)').run(id, tagIdRow.id);
      });
    }
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Delete character
app.delete('/api/characters/:id', (req, res) => {
  const id = req.params.id;
  db.prepare('DELETE FROM characters WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Health check
app.get('/api/health', (req, res) => res.json({ ok: true }));

// ---------------- TAGS & CATEGORIES API ----------------

// List all tags
app.get('/api/tags', (req, res) => {
  const tags = db.prepare('SELECT * FROM tags ORDER BY name').all();
  res.json(tags);
});

// Add a new tag
app.post('/api/tags', (req, res) => {
  const { name } = req.body;
  try {
    const result = db.prepare('INSERT INTO tags (name) VALUES (?)').run(name);
    res.json({ id: result.lastInsertRowid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// List categories
app.get('/api/categories', (req, res) => {
  const cats = db.prepare('SELECT * FROM categories ORDER BY name').all();
  res.json(cats);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Character Journal backend listening on port ${PORT}`);
});
