{\rtf1\ansi\ansicpg932\cocoartf2821
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\paperw11900\paperh16840\margl1440\margr1440\vieww34000\viewh18900\viewkind0
\pard\tx720\tx1440\tx2160\tx2880\tx3600\tx4320\tx5040\tx5760\tx6480\tx7200\tx7920\tx8640\pardirnatural\partightenfactor0

\f0\fs24 \cf0 // \uc0\u12422 \u12417 \u12509 \u12473 \u12488 \u65306 Node.js\u65288 Express\u65289 + Firebase Firestore\u27083 \u25104 \
// server.js\
\
const express = require('express');\
const admin = require('firebase-admin');\
const bodyParser = require('body-parser');\
const path = require('path');\
const fs = require('fs');\
const app = express();\
const PORT = process.env.PORT || 3000;\
\
// Firebase\uc0\u12469 \u12540 \u12499 \u12473 \u12450 \u12459 \u12454 \u12531 \u12488 \u12461 \u12540 \u12398 \u35501 \u12415 \u36796 \u12415 \
const serviceAccount = require('./yumepost-firebase-adminsdk.json');\
\
admin.initializeApp(\{\
  credential: admin.credential.cert(serviceAccount)\
\});\
\
const db = admin.firestore();\
\
app.use(bodyParser.urlencoded(\{ extended: true \}));\
app.use(express.static(path.join(__dirname, 'public')));\
app.set('view engine', 'ejs');\
app.set('views', path.join(__dirname, 'views'));\
\
// \uc0\u12507 \u12540 \u12512 \u12506 \u12540 \u12472 \u65306 \u25237 \u31295 \u12501 \u12457 \u12540 \u12512 \u65286 \u19968 \u35239 \
app.get('/', async (req, res) => \{\
  const snapshot = await db.collection('posts').orderBy('createdAt', 'desc').get();\
  const posts = snapshot.docs.map(doc => (\{ id: doc.id, ...doc.data() \}));\
  const count = posts.length;\
  res.render('index', \{ posts, count \});\
\});\
\
// \uc0\u25237 \u31295 \u20966 \u29702 \
app.post('/submit', async (req, res) => \{\
  const \{ name, dream, tags \} = req.body;\
  const docRef = await db.collection('posts').add(\{\
    name,\
    dream,\
    tags: tags ? tags.split(',').map(t => t.trim()) : [],\
    likes: 0,\
    messages: [],\
    createdAt: new Date()\
  \});\
  res.redirect(`/thanks?id=$\{docRef.id\}`);\
\});\
\
// Thanks\uc0\u12506 \u12540 \u12472 \
app.get('/thanks', (req, res) => \{\
  res.render('thanks', \{ id: req.query.id \});\
\});\
\
// \uc0\u32232 \u38598 \u12506 \u12540 \u12472 \
app.get('/edit/:id', async (req, res) => \{\
  const doc = await db.collection('posts').doc(req.params.id).get();\
  if (!doc.exists) return res.status(404).send('Not found');\
  res.render('edit', \{ post: \{ id: doc.id, ...doc.data() \} \});\
\});\
\
// \uc0\u32232 \u38598 \u20445 \u23384 \
app.post('/edit/:id', async (req, res) => \{\
  const \{ name, dream, tags \} = req.body;\
  await db.collection('posts').doc(req.params.id).update(\{\
    name,\
    dream,\
    tags: tags ? tags.split(',').map(t => t.trim()) : []\
  \});\
  res.redirect('/');\
\});\
\
// \uc0\u12356 \u12356 \u12397 \u27231 \u33021 \
app.post('/like/:id', async (req, res) => \{\
  const ref = db.collection('posts').doc(req.params.id);\
  await ref.update(\{ likes: admin.firestore.FieldValue.increment(1) \});\
  res.redirect('/');\
\});\
\
// \uc0\u24540 \u25588 \u12513 \u12483 \u12475 \u12540 \u12472 \
app.post('/message/:id', async (req, res) => \{\
  const ref = db.collection('posts').doc(req.params.id);\
  const doc = await ref.get();\
  const messages = doc.data().messages || [];\
  messages.push(req.body.message);\
  await ref.update(\{ messages \});\
  res.redirect('/');\
\});\
\
app.listen(PORT, () => console.log(`\uc0\u12422 \u12417 \u12509 \u12473 \u12488 \u36215 \u21205 \u20013 \u65306 http://localhost:$\{PORT\}`));\
}