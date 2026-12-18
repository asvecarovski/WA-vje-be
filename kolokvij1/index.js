// Postman: https://go.postman.co/workspace/a874f33f-86ef-4de3-874f-236d646bbc72

import express from "express";
import path from "path";
import movies from "./routes/movies.js";
import ratings from "./routes/ratings.js";

const app = express();
const port = 3000;

const putanja = path.join(import.meta.dirname, "views", "index.html");

app.use(express.json());
app.use("/movies", movies);
app.use("/ratings", movies);

app.get("/", (req, res) => {
  res.sendFile(putanja);
});

app.listen(port, (error) => {
  if (error) {
    console.log("Došlo je do greške pri pokretanju poslužitelja!");
  }
  console.log(`Poslužitelj sluša na portu ${port}`);
});
