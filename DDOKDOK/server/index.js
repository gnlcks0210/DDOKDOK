const express = require('express')
const path = require('path')
const app = express()
const PORT = process.env.PORT || 3000

app.use('/assets', express.static(path.join(__dirname, '..', 'public', 'assets')))

// In production, serve frontend build
app.use(express.static(path.join(__dirname, '..', 'dist')))
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'))
})

app.listen(PORT, () => console.log(`Server listening on ${PORT}`))