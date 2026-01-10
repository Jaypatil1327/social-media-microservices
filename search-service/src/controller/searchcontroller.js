const Search = require("../models/Search.model");
const searchController = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) throw new Error("No query");
    console.log(query);
    const searchField = await Search.find({ $text: { $search: query } }).sort({
      createdAt: -1,
    });

    console.log(searchField);

    if (!searchField) throw new Error("error occurred while searching");
    return res.status(200).json({
      response: searchField,
      success: true,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: e.message,
    });
  }
};

module.exports = searchController;
