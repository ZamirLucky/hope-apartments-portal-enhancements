// helpers
const isCritical = d => Boolean(d.state?.batteryCritical ?? d.batteryCritical);

// track per-key directions
let sortBy = 'status'; // 'status' by default since that's all you need now
const sortDir = { status: 'desc' }; // 'desc' = Critical first

function sortData(data) {
  if (sortBy === 'status') {
    const dir = sortDir.status;
    data.sort((a, b) => {
      const aw = isCritical(a) ? 1 : 0;
      const bw = isCritical(b) ? 1 : 0;
      return dir === 'asc' ? aw - bw : bw - aw;
    });
  }
}

batteryStatusColumn.addEventListener('click', () => {
  sortBy = 'status';
  sortDir.status = (sortDir.status === 'asc') ? 'desc' : 'asc';
  sortData(filteredData);
  renderTable(filteredData, 1);
});