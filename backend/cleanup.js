const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/identify').then(async () => {
  const db = mongoose.connection.db;
  const res = await db.collection('attendances').deleteMany({ studentId: { $type: 'string' } });
  console.log('Deleted invalid documents:', res.deletedCount);
  process.exit(0);
}).catch(e => console.error(e));
