// ============================================
// YouTubeプレーヤーの設定
// ============================================
var tag = document.createElement('script');
tag.src = "https://www.youtube.com/player_api";
var firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);


// ============================================
// プレイリストの機能
// ============================================

// 配列をランダムに並び替える関数
let Shuffle = false;
let repeat = false;

function arrayShuffle(array) {
    for (let i = (array.length - 1); 0 < i; i--) {
        let r = Math.floor(Math.random() * (i + 1));
        let tmp = array[i];
        array[i] = array[r];
        array[r] = tmp;
    }
    return array;
}

// プレイリストを文字列に変換する関数
function PlayListToData(array) {
    for (i = 0; i < array.length; i++) {
        List = List + array[i] + ',';
    }
}


// プレイリストの設定
var ytPlayer = [];

var PlayList = [];
//こうしないとデータベースがnullのときエラーが出てこれ以下のコードが実行されない
if (serverVideos != null) {
    PlayList = serverVideos;
} else {
    PlayList = [];
}

let List = '';
//PlayListToData(arrayShuffle(PlayList));

// ============================================
// YouTubeプレーヤーの作成
// ============================================

var ytData = [
    {
        id: List,    // 動画ID
        area: 'movie' // 表示場所のID
    }
];

for (let i = 0; i < serverVideos.length; i++) {
    ytData.push({ id: serverVideos[i].Vid, area: 'thumbnail' + i });
}

// プレーヤーの初期化
function onYouTubeIframeAPIReady() {
    for (var i = 0; i < ytData.length; i++) {
        ytPlayer[i] = new YT.Player(ytData[i]['area'], {
            width: '640',    // 幅
            height: '360',   // 高さ
            videoId: ytData[i]['id'],
            playerVars: {
                'playlist': ytData[i]['id']
            },
            events: {
                'onStateChange': onPlayerStateChange
            },
            playerVars: {
                // ここにオブジェクトを追加
                'controls': 0,
                'modestbranding': 1
            }
        });
    }
}



// 再生ボタンの設定
let isPlaying = false;

let playedList = [];
let NowArrayId = -1;

document.getElementById('play-pause-button').addEventListener('click', function () {
    if (isPlaying) {
        document.getElementById('play-pause-button').classList.remove('playing');
        isPlaying = false;
        ytPlayer[0].pauseVideo();
    } else {
        document.getElementById('play-pause-button').classList.add('playing');
        isPlaying = true;
        ytPlayer[0].playVideo();
    }
});
document.getElementById('play-previous').addEventListener('click', function () {
    if (NowArrayId > 0) {
        ytPlayer[0].loadVideoById(playedList[NowArrayId - 1].Vid);
        document.getElementById('plaing-video-name').innerHTML = playedList[NowArrayId - 1].Vname; //プレイ中のビデオ名の変更
        NowArrayId--;
    }
    document.getElementById('play-pause-button').classList.add('playing');
});
document.getElementById('play-next').addEventListener('click', function () {
    if (repeat) {
        PlayMovieRandomOrOrder();
    } else {
        // 現在の動画の長さを取得して最後にシーク
        if (playedList.length - 1 == NowArrayId) {
            const duration = ytPlayer[0].getDuration();
            ytPlayer[0].seekTo(duration, true);
        } else {
            ytPlayer[0].loadVideoById(playedList[NowArrayId + 1].Vid);
            document.getElementById('plaing-video-name').innerHTML = playedList[NowArrayId + 1].Vname; //プレイ中のビデオ名の変更
            NowArrayId++;
        }
        document.getElementById('play-pause-button').classList.add('playing');
    }

});

document.getElementById('forward-10').addEventListener('click', function () {
    ytPlayer[0].seekTo(ytPlayer[0].getCurrentTime() + 10, true);
});
document.getElementById('replay-10').addEventListener('click', function () {
    ytPlayer[0].seekTo(ytPlayer[0].getCurrentTime() - 10, true);
});
//ミュートボタン
let isMuted = false;
document.getElementById('volume').addEventListener('click', function () {
    if (isMuted) {
        document.getElementById('volume').classList.remove('mute');
        isMuted = false;
        ytPlayer[0].unMute();
    } else {
        document.getElementById('volume').classList.add('mute');
        isMuted = true;
        ytPlayer[0].mute();
    }
});



//音楽の単発再生
document.querySelectorAll('#play-music').forEach(button => { //すべてのボタンにクリック動作を付与するイメージ
    button.addEventListener('click', function () {
        const videoId = this.dataset.videoId;  // data-video-idの値を取得 data-video-idがvideoIdと自動で変換されている
        const videoName = this.dataset.videoName;  // data-video-nameの値を取得 data-video-idがvideoNameと自動で変換されている
        document.getElementById('play-pause-button').classList.add('playing');

        ytPlayer[0].loadVideoById(videoId);
        PushToPlayedlist(videoId, videoName);
        document.getElementById('plaing-video-name').innerHTML = videoName;//プレイ中のビデオ名の変更
    });
});


// プレーヤーの状態が変更されたとき
function onPlayerStateChange(event) {
    // 現在のプレーヤーの状態を取得
    var ytStatus = event.target.getPlayerState();
    // 再生終了したとき
    if (ytStatus == YT.PlayerState.ENDED) {
        if (repeat) {
            ytPlayer[0].loadVideoById(playedList[playedList.length - 1].Vid);
        } else {
            PlayMovieRandomOrOrder();
        }
    }
    if (NowArrayId == 0) {
        document.getElementById('play-previous').classList.add('half-transparent');
    } else {
        document.getElementById('play-previous').classList.remove('half-transparent');
    }
}

//ランダムに動画を流すか、順番道理に流すか
function PlayMovieRandomOrOrder() {
    if (Shuffle == true) {
        //ランダムなIDに変更
        let Randomvideo = PlayList[Math.floor(Math.random() * serverVideos.length)];
        ytPlayer[0].loadVideoById(Randomvideo.Vid);
        PushToPlayedlist(Randomvideo.Vid, Randomvideo.Vname);
        document.getElementById('plaing-video-name').innerHTML = Randomvideo.Vname; //プレイ中のビデオ名の変更
    } else {
        //順番道理に流す
        for (let i = 0; i < PlayList.length; i++) {
            if (playedList[playedList.length - 1].Vid == PlayList[i].Vid) {
                if (i == PlayList.length - 1) { //最後の動画の場合最初に戻る
                    PushToPlayedlist(PlayList[0].Vid, PlayList[0].Vname)
                    ytPlayer[0].loadVideoById(PlayList[0].Vid);
                    document.getElementById('plaing-video-name').innerHTML = PlayList[0].Vname; //プレイ中のビデオ名の変更
                    break;
                } else {
                    PushToPlayedlist(PlayList[i + 1].Vid, PlayList[i + 1].Vname)
                    ytPlayer[0].loadVideoById(PlayList[i + 1].Vid);
                    document.getElementById('plaing-video-name').innerHTML = PlayList[i + 1].Vname; //プレイ中のビデオ名の変更
                    break;
                }
            }
        }
    }
}

//プレイ済みの動画リストに追加
function PushToPlayedlist(videoId, videoName) {
    playedList.push({ Vid: videoId, Vname: videoName });
    NowArrayId++;
}

//シャッフルの切り替え
document.getElementById('Isrepeat').addEventListener('click', function () {
    if (repeat) {
        repeat = false;
        document.getElementById('Isrepeat').classList.remove('repeat_on');
    } else {
        repeat = true;
        document.getElementById('Isrepeat').classList.add('repeat_on');
    }
});
//シャッフルの切り替え
document.getElementById('Isshuffle').addEventListener('click', function () {
    if (Shuffle) {
        Shuffle = false;
        document.getElementById('Isshuffle').classList.remove('shuffle_on');
    } else {
        Shuffle = true;
        document.getElementById('Isshuffle').classList.add('shuffle_on');
    }
});

//音量バーの調節
document.getElementById('volume_var').addEventListener('change', inputChange);
function inputChange(event) {
    ytPlayer[0].setVolume(volume_var.value);
}