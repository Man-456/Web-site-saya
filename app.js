/* ============================================================
   app.js — util front-end: toast, konfirmasi hapus, sidebar,
   spinner, dan toggle show-password.
   ============================================================ */
(function () {
    'use strict';

    const App = {
        /** Toast notifikasi (SweetAlert2). type: success|error|warning|info */
        toast: function (type, message) {
            const icon = ['success', 'error', 'warning', 'info'].includes(type) ? type : 'info';
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: icon,
                title: message,
                showConfirmButton: false,
                timer: 3200,
                timerProgressBar: true
            });
        },

        /** Konfirmasi hapus. Menerima <a> atau <form> sebagai target. */
        confirmDelete: function (el) {
            const url = el.getAttribute('data-url');
            const name = el.getAttribute('data-name') || 'data ini';
            Swal.fire({
                title: 'Hapus data?',
                html: 'Anda akan menghapus <strong>' + App.escape(name) + '</strong>.<br>Tindakan ini tidak dapat dibatalkan.',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#dc3545',
                cancelButtonColor: '#6c757d',
                confirmButtonText: 'Ya, hapus',
                cancelButtonText: 'Batal'
            }).then(function (result) {
                if (result.isConfirmed) {
                    App.spinner(true);
                    // Kirim sebagai POST tersembunyi agar aman (butuh CSRF + method)
                    const form = document.createElement('form');
                    form.method = 'POST';
                    form.action = url;
                    const token = document.querySelector('meta[name="csrf-token"]');
                    if (token) {
                        const inp = document.createElement('input');
                        inp.type = 'hidden'; inp.name = '_csrf'; inp.value = token.content;
                        form.appendChild(inp);
                    }
                    document.body.appendChild(form);
                    form.submit();
                }
            });
        },

        escape: function (s) {
            const d = document.createElement('div');
            d.textContent = s;
            return d.innerHTML;
        },

        spinner: function (show) {
            const el = document.getElementById('app-spinner');
            if (el) el.classList.toggle('show', !!show);
        }
    };

    document.addEventListener('DOMContentLoaded', function () {
        // ---- Sidebar toggle (mobile) ----
        const sidebar = document.getElementById('appSidebar');
        const backdrop = document.getElementById('sidebarBackdrop');
        const toggle = document.getElementById('sidebarToggle');
        function closeSidebar() {
            if (sidebar) sidebar.classList.remove('open');
            if (backdrop) backdrop.classList.remove('show');
        }
        if (toggle) toggle.addEventListener('click', function () {
            if (sidebar) sidebar.classList.toggle('open');
            if (backdrop) backdrop.classList.toggle('show');
        });
        if (backdrop) backdrop.addEventListener('click', closeSidebar);

        // ---- Tombol hapus dengan konfirmasi ----
        document.querySelectorAll('[data-confirm-delete]').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                App.confirmDelete(btn);
            });
        });

        // ---- Toggle show password ----
        document.querySelectorAll('[data-toggle-password]').forEach(function (el) {
            el.addEventListener('click', function () {
                const target = document.querySelector(el.getAttribute('data-toggle-password'));
                if (!target) return;
                const isPw = target.type === 'password';
                target.type = isPw ? 'text' : 'password';
                const icon = el.querySelector('i');
                if (icon) icon.className = isPw ? 'bi bi-eye-slash' : 'bi bi-eye';
            });
        });

        // ---- Spinner saat submit form (kecuali form pencarian) ----
        document.querySelectorAll('form[data-loading]').forEach(function (form) {
            form.addEventListener('submit', function () { App.spinner(true); });
        });

        // ---- Auto-hide spinner ketika kembali dari bfcache ----
        window.addEventListener('pageshow', function () { App.spinner(false); });
    });

    window.App = App;
})();
