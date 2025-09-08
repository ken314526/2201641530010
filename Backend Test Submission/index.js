const express = require("express");
const dotenv = require("dotenv");
dotenv.config();
const bodyParser = require("body-parser");
const urlShortenerRoute = require("./routes/urlShortenerRoute");
const { LOG : LoggingMiddleWare } = require("../Logging Middleware/middleware");

const db = require("./config/db");

const app = express();
app.use(bodyParser.json());
app.use(LoggingMiddleWare);

app.get("/", (req, res) => {
  res.status(200).json({ message: "Backend Running !!" });
});

app.use("/", urlShortenerRoute);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
