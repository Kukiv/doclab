const express = require("express");
const booksRouter = require("./routes/books");
const readersRouter = require("./routes/readers");
const loansRouter = require("./routes/loans");

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/books", booksRouter);
app.use("/readers", readersRouter);
app.use("/loans", loansRouter);

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => {
  console.log(`listening on ${port}`);
});
