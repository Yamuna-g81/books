const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const FILE_PATH = path.join(__dirname, "books.json");
function readBooks() {
  try {
    const data = fs.readFileSync(FILE_PATH, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading books.json:", err);
    return [];
  }
}
function writeBooks(books) {
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(books, null, 2));
  } catch (err) {
    console.error("Error writing books.json:", err);
  }
}
app.get("/books", (req, res) => {
  const books = readBooks();
  res.json(books);
});
app.get("/books/available", (req, res) => {
  const books = readBooks();
  const availableBooks = books.filter(b => b.available === true);
  res.json(availableBooks);
});
app.post("/books", (req, res) => {
  const { title, author, available } = req.body;
  if (!title || !author || available === undefined) {
    return res.status(400).json({ error: "Missing required fields: title, author, available" });
  }

  const books = readBooks();
  const newId = books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1;
  const newBook = { id: newId, title, author, available };

  books.push(newBook);
  writeBooks(books);

  res.status(201).json(newBook);
});
app.put("/books/:id", (req, res) => {
  const bookId = parseInt(req.params.id);
  const { title, author, available } = req.body;

  const books = readBooks();
  const bookIndex = books.findIndex(b => b.id === bookId);

  if (bookIndex === -1) {
    return res.status(404).json({ error: "Book not found" });
  }

  if (title !== undefined) books[bookIndex].title = title;
  if (author !== undefined) books[bookIndex].author = author;
  if (available !== undefined) books[bookIndex].available = available;

  writeBooks(books);
  res.json(books[bookIndex]);
});
app.delete("/books/:id", (req, res) => {
  const bookId = parseInt(req.params.id);
  const books = readBooks();
  const filteredBooks = books.filter(b => b.id !== bookId);

  if (filteredBooks.length === books.length) {
    return res.status(404).json({ error: "Book not found" });
  }

  writeBooks(filteredBooks);
  res.json({ message: "Book deleted successfully" });
});
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`📚 Book API server running at http://localhost:${PORT}`);
});
