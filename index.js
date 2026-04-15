import express from "express";
import axios from "axios";
import * as cheerio from "cheerio";

const app = express();
const PORT = process.env.PORT || 3000;

const URL = "https://www.olx.pl/uslugi/q-elektryk-dolny-slask/";

app.get("/", async (req, res) => {
  try {
    const response = await axios.get(URL, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
      }
    });

    const $ = cheerio.load(response.data);
    const results = [];

    // NOWY selektor ogłoszeń
    $("div[data-testid='l-card']").each((i, el) => {
      const title = $(el).find("h6").text().trim();
      const link = $(el).find("a").attr("href");
      const location = $(el).find("p[data-testid='location-date']").text().trim();
      const description = $(el).find("div[data-testid='ad-description']").text().trim();

      const text = (title + " " + description).toLowerCase();

      // Filtr: tylko ogłoszenia, gdzie klient SZUKA elektryka
      const isClientLooking =
        text.includes("szukam") ||
        text.includes("zlecę") ||
        text.includes("zlece") ||
        text.includes("potrzebuję") ||
        text.includes("potrzebuje") ||
        text.includes("elektryk potrzebny") ||
        text.includes("instalacja do wykonania");

      if (isClientLooking) {
        results.push({
          title,
          link: link?.startsWith("http") ? link : "https://www.olx.pl" + link,
          location,
          description
        });
      }
    });

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`Scraper działa na porcie ${PORT}`));
