export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
  iconLink?: string;
  thumbnailLink?: string;
  parents?: string[];
}

export interface DriveQuota {
  limit?: string;
  usage?: string;
  usageInDrive?: string;
}

const DRIVE_API_URL = 'https://www.googleapis.com/drive/v3';
const UPLOAD_API_URL = 'https://www.googleapis.com/upload/drive/v3';

export const listDriveFiles = async (
  accessToken: string,
  folderId: string = 'root',
  searchQuery?: string
): Promise<DriveFile[]> => {
  let q = `'${folderId}' in parents and trashed = false`;
  if (searchQuery && searchQuery.trim()) {
    const escaped = searchQuery.replace(/'/g, "\\'");
    q = `name contains '${escaped}' and trashed = false`;
  }

  const fields = 'files(id, name, mimeType, size, modifiedTime, webViewLink, iconLink, thumbnailLink, parents)';
  const url = `${DRIVE_API_URL}/files?q=${encodeURIComponent(q)}&fields=${encodeURIComponent(fields)}&orderBy=folder,name`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Erreur API Google Drive (${response.status})`);
  }

  const data = await response.json();
  return data.files || [];
};

export const createDriveFolder = async (
  accessToken: string,
  folderName: string,
  parentFolderId: string = 'root'
): Promise<DriveFile> => {
  const metadata = {
    name: folderName,
    mimeType: 'application/vnd.google-apps.folder',
    parents: [parentFolderId],
  };

  const response = await fetch(`${DRIVE_API_URL}/files`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(metadata),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Erreur lors de la création du dossier Drive.`);
  }

  return response.json();
};

export const uploadDriveFile = async (
  accessToken: string,
  fileName: string,
  mimeType: string,
  content: string | Blob,
  parentFolderId: string = 'root'
): Promise<DriveFile> => {
  const metadata = {
    name: fileName,
    parents: [parentFolderId],
  };

  const formData = new FormData();
  formData.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );

  const fileBlob = typeof content === 'string' ? new Blob([content], { type: mimeType }) : content;
  formData.append('file', fileBlob);

  const response = await fetch(`${UPLOAD_API_URL}/files?uploadType=multipart`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Erreur lors de l'envoi du fichier sur Google Drive.`);
  }

  return response.json();
};

export const downloadDriveFileContent = async (
  accessToken: string,
  fileId: string
): Promise<string> => {
  const response = await fetch(`${DRIVE_API_URL}/files/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Erreur lors du téléchargement du fichier.`);
  }

  return response.text();
};

export const deleteDriveFile = async (
  accessToken: string,
  fileId: string
): Promise<void> => {
  const response = await fetch(`${DRIVE_API_URL}/files/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok && response.status !== 204) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Erreur lors de la suppression du fichier Drive.`);
  }
};

export const getDriveQuota = async (accessToken: string): Promise<DriveQuota> => {
  const response = await fetch(`${DRIVE_API_URL}/about?fields=storageQuota`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    return {};
  }

  const data = await response.json();
  return data.storageQuota || {};
};
