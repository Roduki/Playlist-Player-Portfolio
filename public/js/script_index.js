// ============================================
// YouTube検索機能
// ============================================

const API_KEY = youtubeApiKey; //index.ejsで受け取ったAPIキー
const searchButton = document.getElementById('search-button');
const resultsDiv = document.getElementById('results');
const checkBox = document.getElementById('popup');

// 検索ボタンを押したときの処理
searchButton.addEventListener('click', () => {
    const query = document.getElementById('search-query').value;

    searchYouTube(query);
});

// YouTube動画を検索する関数
async function searchYouTube(query) {
    const apiUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=10&q=${encodeURIComponent(query)}&key=${API_KEY}`;

    try {
        const response = await fetch(apiUrl);
        const data = await response.json();
        displayResults(data.items);
    } catch (error) {
        console.error('Error fetching YouTube data:', error);
    }
}

// 検索結果を表示する関数
function displayResults(items) {
    resultsDiv.innerHTML = '<link href="/css/serch.css" rel="stylesheet" type="text/css">'; // 前の検索結果を消す

    items.forEach(item => {
        const videoId = item.id.videoId;
        const title = item.snippet.title;
        const thumbnail = item.snippet.thumbnails.default.url;
        const videoLink = `https://www.youtube.com/watch?v=${videoId}`;

        const resultItem = document.createElement('div');

        //innerHTML内ではfor文などが使えないから外で変数に格納し使用する
        let content = `<option value="" selected disabled>追加</option>`; 
        for (let i = 0; i < AllPlaylist.length; i++){
            content += `<option value="${AllPlaylist[i].name}">${AllPlaylist[i].name}</option>`;
        }

        resultItem.innerHTML = `
        <div class="searched_list">
            <a href="${videoLink}" target="_blank">
                <img src="${thumbnail}" alt="${title}">
                <p>${title}</p>
            </a>
            <form action="/add" method="POST">
                <input type="hidden" name="videoId" value="${videoId}">
                <input type="hidden" name="title" value="${title}">
                <select name="playlistName" onchange="submit(this.form)" class="add_movie">
                ${content}
                </select>
            </form>
        </div>
        `;
        popup.checked = true;
        resultsDiv.appendChild(resultItem);
    });
}