// ゆめポスト：Firebase Functions + Express + Firestore

const functions = require('firebase-functions');
const admin = require('firebase-admin');
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

admin.initializeApp();
const db = admin.firestore();

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ホームページ
app.get('/', async (req, res) => {
  const snapshot = await db.collection('posts').orderBy('createdAt', 'desc').get();
  const posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  const count = posts.length;
  res.render('index', { posts, count });
});

// 投稿処理
app.post('/submit', async (req, res) => {
  const { name, dream, tags } = req.body;
  const docRef = await db.collection('posts').add({
    name,
    dream,
    tags: tags ? tags.split(',').map(t => t.trim()) : [],
    likes: 0,
    messages: [],
    createdAt: new Date()
  });
  res.redirect(`/thanks?id=${docRef.id}`);
});

// Thanksページ
app.get('/thanks', (req, res) => {
  res.render('thanks', { id: req.query.id });
});

// 編集ページ
app.get('/edit/:id', async (req, res) => {
  const doc = await db.collection('posts').doc(req.params.id).get();
  if (!doc.exists) return res.status(404).send('Not found');
  res.render('edit', { post: { id: doc.id, ...doc.data() } });
});

// 編集保存
app.post('/edit/:id', async (req, res) => {
  const { name, dream, tags } = req.body;
  await db.collection('posts').doc(req.params.id).update({
    name,
    dream,
    tags: tags ? tags.split(',').map(t => t.trim()) : []
  });
  res.redirect('/');
});

// いいね機能
app.post('/like/:id', async (req, res) => {
  const ref = db.collection('posts').doc(req.params.id);
  await ref.update({ likes: admin.firestore.FieldValue.increment(1) });
  res.redirect('/');
});

// 応援メッセージ
app.post('/message/:id', async (req, res) => {
  const ref = db.collection('posts').doc(req.params.id);
  const doc = await ref.get();
  const messages = doc.data().messages || [];
  messages.push(req.body.message);
  await ref.update({ messages });
  res.redirect('/');
});

// Cloud Functionsとして公開
exports.app = functions.https.onRequest(app);
