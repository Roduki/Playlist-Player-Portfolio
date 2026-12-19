//パスワードやAPIキーは .env から読み込む
process.loadEnvFile();

const express = require('express');
const session = require('express-session');
const app = express();
const mysql = require('mysql');
const bcrypt = require('bcrypt');

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

//mysqlの設定
const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});
// express-sessionを使うために必要な情報
app.use(
    session({
      secret: process.env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
    })
  );

const PORT = 3000;

//サーバーの起動
app.listen(PORT, () => console.log("サーバーが起動しました"));

app.get('/', (req, res) => {
    console.log(req.session.userId)
    if (req.session.userId === undefined){
        res.render('login.ejs', { errors: [] });
    }else{
        connection.query(
            'SELECT playlist FROM users WHERE id = ?',
            [req.session.userId],
            (error, results) => {
                req.session.videos = JSON.parse(results[0].playlist);
                if (req.session.videos === null) {
                    req.session.videos = [];
                }
                res.render('index.ejs', { videos: req.session.videos, playlistId: req.session.playlistId, youtubeApiKey: process.env.YOUTUBE_API_KEY });
                console.log(req.session.videos);
            }
        )
    }

});


//プレイリストの選択(ここでplaylistIdとplaylistNameが取得できる)
app.post('/selectplaylist', (req, res) => {
    req.session.playlistName = req.body.playlistName;
    //playlistIdを取得
    connection.query(
        'SELECT playlist FROM users WHERE id = ?',
        [req.session.userId],
        (error, results) => {
            req.session.videos = JSON.parse(results[0].playlist);
            for (let i = 0; i < req.session.videos.length; i++) {
                if (req.session.videos[i].name === req.session.playlistName) {
                    req.session.playlistId = i;
                    break;
                }
            }
            res.redirect('/movie');
            console.log(req.session.playlistId);
        }
    )
});

//動画の追加
app.post('/add', (req, res) => {

    //プレイリストの選択(ここでplaylistIdとplaylistNameが取得できる)
    req.session.playlistName = req.body.playlistName;
    //playlistIdを取得
    connection.query(
        'SELECT playlist FROM users WHERE id = ?',
        [req.session.userId],
        (error, results) => {
            req.session.videos = JSON.parse(results[0].playlist);
            for (let i = 0; i < req.session.videos.length; i++) {
                if (req.session.videos[i].name === req.session.playlistName) {
                    req.session.playlistId = i;
                    break;
                }
            }


            //動画の追加
            connection.query(
                'SELECT playlist FROM users WHERE id = ?',
                [req.session.userId],
                (error, results) => {
                    req.session.videos = JSON.parse(results[0].playlist);//保存してるプレイリストすべて取得
                    req.session.playlist = req.session.videos[req.session.playlistId];//選択したプレイリスト取得
                    let overlap = true;
                    for(let i = 0; i < req.session.playlist.videolist.length ; i++){  //既に追加されている動画を追加できないようにする
                        if (req.body.videoId == req.session.playlist.videolist[i].Vid){
                            overlap = false;
                        }
                    }
                    if (overlap){
                        req.session.playlist.videolist.push({Vname:req.body.title, Vid:req.body.videoId});//選択したプレイリストに動画を追加
                    }
                    req.session.videos = req.session.videos.filter(function(item) { //保存してるプレイリストから選択したプレイリストを削除
                        return item !== req.session.playlist;
                    })
                    req.session.videos.push(req.session.playlist);//保存してるプレイリストに選択したプレイリストを追加
        
                    connection.query(
                        'UPDATE users SET playlist = ? WHERE id = ?',
                        [JSON.stringify(req.session.videos),req.session.userId],
                        (error, results) => {
                            console.log(req.session.videos);
                            res.redirect('/');
                        }
                    );
                }
            )
        }
    )



});

//動画の削除
app.post('/delete', (req, res) => {

    connection.query(
        'SELECT playlist FROM users WHERE id = ?',
        [req.session.userId],
        (error, results) => {
            req.session.videos = JSON.parse(results[0].playlist);//保存してるプレイリストすべて取得
            req.session.playlist = req.session.videos[req.session.playlistId];//選択したプレイリスト取得

            for(let i = 0; i < req.session.playlist.videolist.length ; i++){  //動画の削除
                if (req.body.videoId == req.session.playlist.videolist[i].Vid){
                    req.session.playlist.videolist.splice( i, 1 );
                    break;
                }
            }
            req.session.videos = req.session.videos.filter(function(item) { //保存してるプレイリストから選択したプレイリストを削除
                return item !== req.session.playlist;
            })
            req.session.videos.push(req.session.playlist);//保存してるプレイリストに選択したプレイリストを追加

            connection.query(
                'UPDATE users SET playlist = ? WHERE id = ?',
                [JSON.stringify(req.session.videos),req.session.userId],
                (error, results) => {
                    console.log(req.session.videos);
                    res.redirect('/movie');
                }
            );
        }
    )
});

//プレイリストの作成
app.post('/createplaylist', (req, res) => {
    connection.query(
        'SELECT playlist FROM users WHERE id = ?',
        [req.session.userId],
        (error, results) => {
            videos = JSON.parse(results[0].playlist);
            if (req.session.videos === null) {
                req.session.videos = [];
                req.session.videos.push({ name: req.body.listname, videolist: [] });
            } else {
                req.session.videos.push({ name: req.body.listname, videolist: [] });
            }

            connection.query(
                'UPDATE users SET playlist = ? WHERE id = ?',
                [JSON.stringify(req.session.videos),req.session.userId],
                (error, results) => {
                    req.session.playlistName = req.body.listname;
                    req.session.playlistId = req.session.videos.length - 1;
                    res.redirect('/');
                }
            );
        }
    )
});

//プレイリストの削除
app.post('/deleteplaylist', (req, res) => {
    connection.query(
        'SELECT playlist FROM users WHERE id = ?',
        [req.session.userId],
        (error, results) => {
            req.session.videos = JSON.parse(results[0].playlist);//保存してるプレイリストすべて取得
            
            for(let i = 0; i < req.session.videos.length ; i++){  //動画の削除
                if (req.body.playlist == req.session.videos[i].name){
                    req.session.videos.splice( i, 1 );
                    break;
                }
            }

            connection.query(
                'UPDATE users SET playlist = ? WHERE id = ?',
                [JSON.stringify(req.session.videos),req.session.userId],
                (error, results) => {
                    res.redirect('/');
                }
            );
        }
    )
});

//ログイン機能
app.get('/login', (req, res) => {
    res.render('login.ejs', { errors: [] });
});

app.post('/login', (req, res) => {
    const errors = [];

    connection.query(
        'SELECT * FROM users WHERE username = ?',
        [req.body.username],
        (error, results) => {
            if (results.length > 0) {
                const plain = req.body.password;
                const hash = results[0].password;

                bcrypt.compare(plain, hash, (error, isEqual) => {
                    if (isEqual) {
                        req.session.userId = results[0].id;
                        req.session.username = results[0].username;
                        res.redirect('/');
                    } else {
                        errors.push("ユーザーネームまたはパスワードが違います");
                        res.render('login.ejs', { errors: errors });
                    }
                })
            } else {
                errors.push("そのようなユーザーネームは登録されていません");
                res.render('login.ejs', { errors: errors });
            }
        }
    )
})


//新規登録機能
app.get('/signup', (req, res) => {
    res.render('signup.ejs', { errors: [] });
  });
  
  app.post('/signup',
    (req, res, next) => {
      const username = req.body.username;
      const password = req.body.password;
      const errors = [];
      if (username === "") {
        errors.push("ユーザー名が未入力です");
      }
      if (password === "") {
        errors.push("パスワードが未入力です");
      }
      if (errors.length > 0) {
        res.render('signup.ejs', { errors: errors })
      } else {
        next();
      }
    },
  
    (req, res, next) => {
      const errors = [];
      connection.query(
        'SELECT * FROM users WHERE username = ?',
        [req.body.username],
        (error, results) => {
          if (results.length > 0) {
            errors.push('既に登録されたユーザー名です');
            res.render('signup.ejs', { errors: errors });
          } else {
            next();
          }
        }
      );
    },
  
    (req, res) => {
      const username = req.body.username;
      const password = req.body.password;
      bcrypt.hash(password, 10, (error, hash) => {
        connection.query(
          'INSERT INTO users (username, password) VALUES (?, ?)',
          [username, hash],
          (error, results) => {
            req.session.userId = results.insertId; //MYSQLでINSERT文を実行した後に自動生成された主キー（ID)
            req.session.username = username;
            res.redirect('/');
          }
        );
      })
    });

app.get('/movie', (req, res) => {
    if (req.session.userId === undefined){
        res.render('login.ejs', { errors: [] });
    }else{
        res.render('movie.ejs', { videos: req.session.videos ,playlistId: req.session.playlistId});
    }
})
