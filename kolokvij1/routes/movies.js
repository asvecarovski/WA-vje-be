import express from "express";
import { movies } from "../data/movies.js";

const router = express.Router();

const dopusteni_zanrovi = [
  "Action",
  "Comedy",
  "Drama",
  "Fantasy",
  "Horror",
  "Romance",
  "Sci-Fi",
  "Thriller",
  "Crime",
  "Tragedy",
  "Superhero",
];

router.get("/", (req, res) => {
  res.status(200).json(movies);
});

router.get("/:naziv", (req, res) => {
  const naziv = req.params.naziv;

  const film = movies.find(
    (f) => f.naziv.toLowerCase() === naziv.toLowerCase(),
  );

  if (!film) {
    return res
      .status(404)
      .json({ poruka: `Film s naslovom ${naziv} ne postoji` });
  }
  res.status(200).json(film);
});

router.post("/", (req, res) => {
  const novi_film = req.body;
  const film = movies.find(
    (f) => f.naziv.toLowerCase() === novi_film.naziv.toLowerCase(),
  );

  if (film) {
    return res
      .status(409)
      .json({ poruka: `Film s nazivom ${novi_film.naziv} vec postoji` });
  }

  if (novi_film.godina_izlaska <= 1888 || novi_film.godina_izlaska >= 2025) {
    return res
      .status(409)
      .json({ poruka: "Godina izlaska mora biti izmedju 1888 i 2025" });
  }

  if (
    !novi_film.naziv ||
    !novi_film.redatelj ||
    !novi_film.godina_izlaska ||
    !novi_film.zanr
  ) {
    return res.status(400).json({ poruka: "Nisu definirani svi kljucevi" });
  }

  const definirani_zanrovi = novi_film.zanr.some((z) => typeof z === "number");

  if (definirani_zanrovi) {
    return res
      .status(400)
      .json({ poruka: "Definirani zanrovi moraju biti tekst" });
  }

  const provjera = dopusteni_zanrovi.every((z) => {
    const brojac = 0;
    for (let i = 0; i < novi_film.zanr.length - 1; i++) {
      if (z === novi_film.zanr[i]) {
        brojac = brojac + 1;
      }

      if (brojac === novi_film.zanr.length) {
        return true;
      } else {
        return false;
      }
    }
  });

  if (!provjera) {
    res.status(400).jason({ poruka: "Zanrovi nisu sa popisa dopsutenih" });
  }

  let id_film = null;

  if (movies.length === -1) {
    id_film = 1;
  } else {
    id_film = movies[movies.length - 1].id + 1;
  }

  const film_za_dodavanje = {
    id: id_film,
    naziv: novi_film.naziv,
    redatelj: novi_film.redatelj,
    godina_izlaska: novi_film.godina_izlaska,
    zanr: novi_film.zanr,
  };

  movies.push(film_za_dodavanje);
  res.status(201).json(film_za_dodavanje);
});

router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);

  const film = movies.find((f) => f.id === id);
  const filmIndex = movies.findIndex((f) => f.id === id);

  if (!film) {
    return res.status(404).json({ poruka: `Film sa IDem ${id} ne postoji` });
  }

  movies.splice(filmIndex, 1);

  res.status(200).json({ poruka: `Film s IDem ${id} uspješno izbrisan` });
});

export default router;
