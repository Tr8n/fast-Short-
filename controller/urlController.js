const express = require('express');
const router = express.Router();
const Url = require('../model');
const { nanoid } = require('nanoid');
const validUrl = require('valid-url');

const client = require('../client/client');
// POST /api/shorten
async function isShorten(req, res) {
    const { originalUrl } = req.body;
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';    
    // Check base url
    if (!validUrl.isUri(baseUrl)) {
        return res.status(401).json('Invalid base URL');
    }   
    if (!validUrl.isUri(originalUrl)) {
        return res.status(401).json('Invalid Original URL');
    }

    try {
        // 1. Check cache
        const cachedUrl = await client.get(originalUrl);
        if (cachedUrl) {
            return res.json(JSON.parse(cachedUrl));
        }

        // 2. Check DB
        let url = await Url.findOne({ originalUrl });
        if (url) {
            // Cache the result for future requests
            await client.set(originalUrl, JSON.stringify(url));
            return res.json(url);
        } else {
            // 3. Create new short URL
            const shortCode = nanoid(7);
            const shortUrl = `${baseUrl}/${shortCode}`;


            url = new Url({
                originalUrl,
                shortUrl,
                dateCreated: new Date()
            });
            await url.save();

            // Cache the new URL
            await client.set(originalUrl, JSON.stringify(url));
            res.json(url);
        }
          } catch (err) {
        console.error(err);
        res.status(500).json('Server error');
    }
}
// Add this to your controller
async function getOriginalUrl(req, res) {
    const { shortCode } = req.params;
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    const shortUrl = `${baseUrl}/${shortCode}`;

    try {
        // 1. Check cache
        const cached = await client.get(shortUrl);
        if (cached) {
            const url = JSON.parse(cached);
            return res.redirect(url.originalUrl);
        }

        // 2. Check DB
        const url = await Url.findOne({ shortUrl });
        if (url) {
            // Cache for future
            await client.set(shortUrl, JSON.stringify(url));
            return res.redirect(url.originalUrl);
        } else {
            return res.status(404).json('URL not found');
        }
    } catch (err) {
        console.error(err);
        res.status(500).json('Server error');
    }
}
module.exports = { isShorten, getOriginalUrl };