// Pagination logic
(function () {
    const emailAccountPerPage = 25;
    const tableBody   = document.getElementById('tableBody');
    const rows    = Array.from(tableBody.querySelectorAll('tr'));
    const paginationControls   = document.getElementById('paginationControls');

    if (!rows.length) { paginationControls.innerHTML = ''; return; }

    let page = 1;
    const totalPages = Math.ceil(rows.length / emailAccountPerPage);

    function show(p) {
        page = Math.min(Math.max(1, p), totalPages);
        rows.forEach((tr, i) => {
        const inPage = i >= (page - 1) * emailAccountPerPage && i < page * emailAccountPerPage;
        tr.style.display = inPage ? '' : 'none';
        });
        renderpaginationControls();
    }

    function renderpaginationControls() {
        paginationControls.innerHTML = '';

        // Show page info
        const pageInfo = document.createElement("span");
        pageInfo.classList.add("me-3");
        pageInfo.textContent = `Page ${page} of ${totalPages}`;

        paginationControls.appendChild(pageInfo);

        const prev = document.createElement('button');
        prev.textContent = 'Previous';
        prev.className = 'btn btn-primary me-2';
        prev.disabled = page === 1;
        prev.onclick = () => show(page - 1);

        const next = document.createElement('button');
        next.textContent = 'Next';
        next.className = 'btn btn-primary';
        next.disabled = page === totalPages;
        next.onclick = () => show(page + 1);

        paginationControls.append(prev, next);
    }

    show(1);
})();