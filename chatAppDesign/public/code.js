(function() {
    const socket = io();

    let name;

    const form = document.querySelector('.form-container');
    const formButton = document.querySelector('.form  .input-field  button');

    const chat = document.querySelector('.app-container');
    const chatContainer = document.querySelector('.chat-container');
    const sendBtn = document.querySelector('.input button');

    const exitBtn = document.querySelector('.header button');

    const userPanel = document.querySelector('.users');
    
    formButton.addEventListener('click', () => {
        const userInput = document.querySelector('.form  .input-field  input').value;
        if(userInput.length == 0) return; 
        name = userInput;
        socket.emit('newuser', name);
        form.classList.add('hidden');
        chat.classList.remove('hidden');
        document.querySelector('.form  .input-field  input').value = '';
    });

    sendBtn.addEventListener('click', () => {
        const userMessage = document.querySelector('.input input').value;

        if (userMessage.length === 0) return;

        rendermessage('My', {
            name: name,
            data: userMessage
        });

        socket.emit('message', {
            name: name,
            data: userMessage
        });
        document.querySelector('.input input').value = '';
    });

    exitBtn.addEventListener('click', () => {
        socket.emit('left', name);
        form.classList.remove('hidden');
        chat.classList.add('hidden');
    });

    socket.on('update', (messObj) => {
        mess = messObj.type === 'join' ? `${messObj.name} has joined` : `${messObj.name} has lefted`;
        rendermessage('update', mess);
        renderUser(messObj);
    });

    socket.on('message', (mess) => {
        rendermessage('other', mess);
    });

    socket.on('renderUsers', (users) => {
        userPanel.innerHTML = '';
        renderPanel(users);
    });

    const rendermessage = (type, data) => {
        if(type === 'update') {
            let updateEle = document.createElement('div');
            updateEle.setAttribute('class', 'update-message');
            updateEle.innerHTML = data;
            chatContainer.appendChild(updateEle);
        }
        else if(type === 'My') {
            let myMessage = document.createElement('div');
            myMessage.setAttribute('class', 'message-con my-message');
            
            let icon = data.name.length === 1 ? data.name[0].toUpperCase() : data.name[0].toUpperCase() + data.name[1].toUpperCase();
            myMessage.innerHTML = `
                <div class="icon">${icon}</div>
                <div class="message">
                    ${data.data}
                </div>   
            `
            chatContainer.appendChild(myMessage);
        }
        else if(type === 'other') {
            let othMessage = document.createElement('div');
            othMessage.setAttribute('class', 'message-con oth-message');
            
            let icon = data.name.length === 1 ? data.name[0].toUpperCase() : data.name[0].toUpperCase() + data.name[1].toUpperCase();
            othMessage.innerHTML = `
                <div class="icon">${icon}</div>
                <div class="message">
                    ${data.data}
                </div>   
            `
            chatContainer.appendChild(othMessage);
        }
        //scroll chat to end
        chatContainer.scrollTop = chatContainer.scrollHeight - chatContainer.clientHeight;
    } 
    const renderUser = (user) => {
        console.log('this is render user');
        if(user.type === 'join') {
            let ele = document.createElement('div');
            let icon = user.name.length === 1 ? user.name[0].toUpperCase() : user.name[0].toUpperCase() + user.name[1].toUpperCase();
            ele.setAttribute('class', 'user');
            ele.setAttribute('id', user.socketId);
            ele.innerHTML = `
                <div class="icon">${icon}</div>
                <p>${user.name}</p>
            `
            userPanel.appendChild(ele);
        }
        else {
            let eleRemove = document.getElementById(user.socketId);
            eleRemove.remove();
        }
    }
    const renderPanel = (users) => {
        console.log('this is renderPanel');
        users.forEach(user => {
            let ele = document.createElement('div');
            let icon = user.name.length === 1 ? user.name[0].toUpperCase() : user.name[0].toUpperCase() + user.name[1].toUpperCase();
            ele.setAttribute('class', 'user');
            ele.setAttribute('id', user.socketId);
            ele.innerHTML = `
                <div class="icon">${icon}</div>
                <p>${user.name}</p>
            `
            userPanel.appendChild(ele);
        });
    }
})();