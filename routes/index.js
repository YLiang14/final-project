var express = require('express');
var router = express.Router();
const Users = require('../models/users');
const mongoose = require('mongoose');

//  GET / — list all 
router.get('/', async function (req, res, next) {
  try {
    const { genre } = req.query;
    const sort = (req.query.sort || '').toLowerCase();

    let query;
    if (genre && genre !== 'All') {
      // "find genre exactly equal to <genre>"
      query = Users.find({ genre: genre });
    } else {
      query = Users.find({});
    }

    if (sort === 'az') {
      // A–Z — alphabetical by show name, ignore case
      query = query
        .collation({ locale: 'en', strength: 1 })
        .sort({ name: 1 }); 
    } else {
      // Newest — most recently added first
      query = query.sort({ createdAt: -1 });
    }

    const data   = await query;
    const genres = await Users.distinct('genre');

    if (req.baseUrl === '/entries') {
      return res.json({ success: true, count: data.length, data });
    }

    res.render('index', {
      title: 'TV Recommendations',
      users: data,
      genres,
      selectedGenre: genre || 'All',
      selectedSort:  sort  || 'newest'
    });
  } catch (error) {
    console.error(error);
    if (req.baseUrl === '/entries') {
      return res.status(500).json({ success: false, error: 'Server error' });
    }
    res.status(500).send('Error loading recommendations');
  }
});

// POST / — add new entry 
router.post('/', async function (req, res, next) {
  try {
    const { name, genre, mood, rating } = req.body;

    if (!name || !genre || !mood) {
      const msg = 'Name, genre, and comment are all required';
      return req.baseUrl === '/entries'
        ? res.status(400).json({ success: false, error: msg })
        : res.status(400).send(msg);
    }

    const entry = await Users.create({
      name:   name.trim(),
      genre:  genre.trim(),
      mood:   mood.trim(),
      rating: Number(rating) || 0,
    });

    if (req.baseUrl === '/entries') {
      return res.status(201).json({ success: true, data: entry });
    }
    res.redirect('/');
  } catch (error) {
    console.error('POST failed:', error);
    if (req.baseUrl === '/entries') {
      return res.status(500).json({ success: false, error: error.message });
    }
    res.status(500).send('Error saving recommendation');
  }
});

// POST /:id/like — increment likes
router.post('/:id/like', async function (req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send('Invalid entry id');
    }
    const entry = await Users.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    );
    if (!entry) {
      return res.status(404).send('Entry not found');
    }
    res.redirect('back');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error liking entry');
  }
});

// GET /:id — single entry 
router.get('/:id', async function (req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, error: 'Invalid entry id' });
    }
    const entry = await Users.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ success: false, error: 'Entry not found' });
    }
    res.json({ success: true, data: entry });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;