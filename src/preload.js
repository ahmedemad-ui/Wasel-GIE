const { contextBridge, ipcRenderer } = require('electron');

const call = async (name, ...args) => {
  const r = await ipcRenderer.invoke(name, ...args);
  if (!r.ok) throw new Error(r.error);
  return r.data;
};

contextBridge.exposeInMainWorld('wasel', {
  session: () => call('auth:session'),
  signIn: (asOlo) => call('auth:signIn', asOlo === true),
  hasOloClient: () => call('auth:hasOloClient'),
  signOut: () => call('auth:signOut'),
  oloSession: () => call('olo:session'),
  oloSignIn: () => call('olo:signIn'),
  oloSignOut: () => call('olo:signOut'),
  getSettings: () => call('settings:get'),
  setSettings: (patch) => call('settings:set', patch),
  loadData: () => call('data:load'),
  setStatus: (args) => call('data:setStatus', args),
  resetProject: (args) => call('data:reset', args),
  exportProject: (args) => call('data:export', args),
  send: (msg) => call('mail:send', msg),
  draft: (msg) => call('mail:draft', msg),
  openExternal: (url) => call('open:url', url),
  signature: () => call('mail:signature'),
  sendAs: () => call('mail:sendas'),
  replies: (addresses, acct) => call('mail:replies', addresses, acct),
  bounces: (addresses, acct) => call('mail:bounces', addresses, acct),
  pickFile: () => call('file:pick'),
  openFile: (f) => call('file:open', f),
  saveFile: (f) => call('file:save', f),
  pack: (name) => call('pack:get', name),
  oloFiles: () => call('olo:files'),
  oloFileData: () => call('olo:fileData'),
  oloAddFile: (at) => call('olo:addFile', at),
  oloRemoveFile: (at) => call('olo:removeFile', at),
  oloResetFiles: () => call('olo:resetFiles'),
  waStatus: (a) => call('wa:status', a),
  waOpen: (a) => call('wa:open', a),
  waUnlink: (a) => call('wa:unlink', a),
  waSend: (a) => call('wa:send', a),
  batchGet: () => call('batch:get'),
  batchSave: (b) => call('batch:save', b),
  batchClear: () => call('batch:clear'),
  batchProgress: (p) => call('batch:progress', p),
  notify: (n) => call('batch:notify', n),
  installUpdate: () => ipcRenderer.invoke('update:install'),
  checkUpdate: () => ipcRenderer.invoke('update:check'),
  onUpdateReady: (fn) => ipcRenderer.on('update-ready', (_e, v) => fn(v)),
  onManualUpdate: (fn) => ipcRenderer.on('update-manual', (_e, v) => fn(v)),
});
