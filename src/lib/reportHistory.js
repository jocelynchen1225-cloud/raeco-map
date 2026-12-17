function database() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("aal-reports", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("reports", { autoIncrement: true });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function archiveReport(html, title) {
  try {
    const db = await database();
    const transaction = db.transaction("reports", "readwrite");
    const documentCopy = new DOMParser().parseFromString(html, "text/html");
    documentCopy.querySelectorAll("script,button,nav,a").forEach(node => node.remove());
    transaction.objectStore("reports").add({ html: documentCopy.documentElement.outerHTML, title, date: Date.now() });
    transaction.oncomplete = () => window.dispatchEvent(new Event("report-saved"));
    transaction.onabort = () => alert("Report history could not be saved on this device.");
    db.close();
  } catch {
    alert("Report history is unavailable in this browser.");
  }
}

export async function readReports() {
  const db = await database();
  const request = db.transaction("reports").objectStore("reports").getAll();
  db.close();
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result.reverse());
    request.onerror = () => reject(request.error);
  });
}
