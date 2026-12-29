document.addEventListener('DOMContentLoaded', async () => {
  const loginSection = document.getElementById('login-section');
  const dashboardSection = document.getElementById('dashboard-section');
  const loginForm = document.getElementById('login-form');
  const loginStatus = document.getElementById('login-status');
  const uploadForm = document.getElementById('upload-form');
  const uploadStatus = document.getElementById('upload-status');
  const mediaList = document.getElementById('admin-media-list');
  const logoutBtn = document.getElementById('logout-btn');

  if (!supabaseClient) {
    loginStatus.style.color = '#b91c1c';
    loginStatus.textContent = 'Please add your SUPABASE_URL and SUPABASE_ANON_KEY in js/supabase-config.js first.';
    return;
  }

  async function checkSession() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session) {
      loginSection.style.display = 'none';
      dashboardSection.style.display = 'block';
      loadMedia();
    } else {
      loginSection.style.display = 'block';
      dashboardSection.style.display = 'none';
    }
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginStatus.textContent = 'Signing in...';
    const email = document.getElementById('admin-email').value.trim();
    const password = document.getElementById('admin-password').value;

    const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) {
      loginStatus.style.color = '#b91c1c';
      loginStatus.textContent = error.message;
    } else {
      loginStatus.textContent = '';
      checkSession();
    }
  });

  logoutBtn.addEventListener('click', async () => {
    await supabaseClient.auth.signOut();
    checkSession();
  });

  uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const category = document.getElementById('upload-category').value;
    const title = document.getElementById('upload-title').value.trim();
    const fileInput = document.getElementById('upload-file');
    const file = fileInput.files[0];
    if (!file) return;

    uploadStatus.style.color = '#1a1d24';
    uploadStatus.textContent = 'Uploading...';

    const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
    const filePath = `${category}/${Date.now()}_${file.name.replace(/\s+/g, '-')}`;

    const { error: uploadError } = await supabaseClient.storage
      .from('project-media')
      .upload(filePath, file);

    if (uploadError) {
      uploadStatus.style.color = '#b91c1c';
      uploadStatus.textContent = 'Upload failed: ' + uploadError.message;
      return;
    }

    const { data: publicData } = supabaseClient.storage
      .from('project-media')
      .getPublicUrl(filePath);

    const { error: dbError } = await supabaseClient
      .from('media_items')
      .insert([{
        service_category: category,
        media_type: mediaType,
        title: title || category,
        url: publicData.publicUrl,
        storage_path: filePath
      }]);

    if (dbError) {
      uploadStatus.style.color = '#b91c1c';
      uploadStatus.textContent = 'Database error: ' + dbError.message;
      return;
    }

    uploadStatus.style.color = '#15803d';
    uploadStatus.textContent = 'Uploaded successfully!';
    uploadForm.reset();
    loadMedia();
  });

  async function loadMedia() {
    const { data, error } = await supabaseClient
      .from('media_items')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      mediaList.innerHTML = `<p style="color:#b91c1c;">Error loading media: ${error.message}</p>`;
      return;
    }

    if (!data.length) {
      mediaList.innerHTML = '<p>No media uploaded yet.</p>';
      return;
    }

    mediaList.innerHTML = data.map(item => `
      <div class="media-card">
        ${item.media_type === 'video'
          ? `<video src="${item.url}" controls></video>`
          : `<img src="${item.url}" alt="${item.title || ''}">`}
        <div class="media-card-body">
          <div>
            <strong style="font-size:0.9rem;">${item.title || 'Project'}</strong>
            <div style="font-size:0.78rem; color:var(--color-text-muted);">${item.service_category}</div>
          </div>
          <button class="btn btn-outline" style="padding:6px 12px; font-size:0.8rem;" onclick="deleteMedia('${item.id}', '${item.storage_path || ''}')">Delete</button>
        </div>
      </div>
    `).join('');
  }

  window.deleteMedia = async (id, storagePath) => {
    if (!confirm('Delete this item?')) return;
    if (storagePath) {
      await supabaseClient.storage.from('project-media').remove([storagePath]);
    }
    await supabaseClient.from('media_items').delete().eq('id', id);
    loadMedia();
  };

  checkSession();
});
