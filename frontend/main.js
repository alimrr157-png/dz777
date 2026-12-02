const output = document.getElementById('output');
const statusElement = document.getElementById('status');
const result = document.getElementById('result');

let usersContainer = document.getElementById('users-list');
if (!usersContainer && output) {
  usersContainer = document.createElement('div');
  usersContainer.id = 'users-list';
  usersContainer.style.marginTop = '16px';
  usersContainer.style.display = 'flex';
  usersContainer.style.flexDirection = 'column';
  usersContainer.style.gap = '8px';
  output.insertAdjacentElement('afterend', usersContainer);
}

const idInput = document.getElementById('userId');
const usernameInput = document.getElementById('username');
const descriptionInput = document.getElementById('description');

const btnGetAll = document.getElementById('btn-get-all');
const btnGetDetail = document.getElementById('btn-get-one');
const btnPost = document.getElementById('btn-post');
const btnPut = document.getElementById('btn-put');
const btnPatch = document.getElementById('btn-patch');
const btnDelete = document.getElementById('btn-delete');

const BASE_API = 'http://localhost:3000/users';

const trimmed = (element) => element.value.trim();

const showResult = (status, data, isError = false) => {
  output.style.display = 'block';
  statusElement.textContent = `Статус: ${status ? status : 'Error'}`;
  statusElement.classList.remove('ok', 'err');

  if (!isError && status >= 200 && status < 300) {
    statusElement.classList.add('ok');
  } else {
    statusElement.classList.add('err');
  }

  result.textContent = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
};

const requester = async (method, id, payload) => {
  try {
    const settingsFetch = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    if (payload) {
      settingsFetch.body = JSON.stringify(payload);
    }

    const response = await fetch(`${BASE_API}${id ? `/${id}` : ''}`, settingsFetch);
    const data = await response.json();

    showResult(response.status, data, !response.ok);
    return response.ok ? data : null;
  } catch (error) {
    showResult('Error', error.message, true);
    return null;
  }
};

const renderUsers = (users) => {
  if (!usersContainer) return;
  usersContainer.innerHTML = '';
  if (!Array.isArray(users)) return;

  users.forEach((user) => {
    const card = document.createElement('div');
    card.style.border = '1px solid #ccc';
    card.style.padding = '10px 12px';
    card.style.cursor = 'pointer';
    card.style.background = '#fff';

    const idLine = document.createElement('div');
    idLine.textContent = `ID: ${user.id}`;

    const nameLine = document.createElement('div');
    nameLine.textContent = `Имя: ${user.username}`;

    const descLine = document.createElement('div');
    descLine.textContent = `Описание: ${user.description || ''}`;

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.textContent = 'Удалить';
    deleteBtn.style.marginTop = '8px';

    card.addEventListener('click', () => {
      idInput.value = user.id;
      usernameInput.value = user.username || '';
      descriptionInput.value = user.description || '';
    });

    deleteBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const deleted = await requester('DELETE', user.id);
      if (deleted) {
        await getAll();
      }
    });

    card.append(idLine, nameLine, descLine, deleteBtn);
    usersContainer.appendChild(card);
  });
};

const getAll = async () => {
  const data = await requester('GET');
  if (Array.isArray(data)) {
    renderUsers(data);
  }
};

const getOne = () => {
  const id = trimmed(idInput);
  if (!id) {
    alert('Укажите id');
    return;
  }
  requester('GET', id);
};

const create = () => {
  const username = trimmed(usernameInput);
  const description = trimmed(descriptionInput);
  if (!username || !description) {
    alert('Укажите username и description');
    return;
  }
  requester('POST', '', { username, description });
};

const put = () => {
  const id = trimmed(idInput);
  const username = trimmed(usernameInput);
  const description = trimmed(descriptionInput);
  if (!id) {
    alert('Укажите id');
    return;
  }
  if (!username && !description) {
    alert('Укажите username и description');
    return;
  }
  requester('PUT', id, { username, description });
};

const patch = () => {
  const id = trimmed(idInput);
  const username = trimmed(usernameInput);
  const description = trimmed(descriptionInput);
  if (!id) {
    alert('Укажите id');
    return;
  }
  if (!username && !description) {
    alert('Укажите username или description');
    return;
  }

  const payload = {};
  if (username) payload.username = username;
  if (description) payload.description = description;
  requester('PATCH', id, payload);
};

const deleteUser = async () => {
  const id = trimmed(idInput);
  if (!id) {
    alert('Укажите id');
    return;
  }
  const deleted = await requester('DELETE', id);
  if (deleted) {
    await getAll();
  }
};

btnGetAll.onclick = getAll;
btnGetDetail.onclick = getOne;
btnPost.onclick = create;
btnPut.onclick = put;
btnPatch.onclick = patch;
btnDelete.onclick = deleteUser;