# BFHL Hierarchy Processor

This project contains a Node.js Express API and React frontend for the Chitkara Full Stack Engineering Challenge.

The API exposes POST /bfhl and processes node edges like A->B. It validates entries, removes duplicates, handles multi-parent cases, detects cycles, builds hierarchy trees, calculates depth, and returns a summary.

## Tech Stack

- Node.js
- Express.js
- React
- Vite

## API Endpoint

POST /bfhl

Request:

{
  "data": ["A->B", "A->C", "B->D"]
}