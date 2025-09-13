document.getElementById("periodeForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const namaKaryawan = document.getElementById("nama").value;
    const bulanIndex = parseInt(document.getElementById("bulan").value);
    const tahun = parseInt(document.getElementById("tahun").value);

    if (!namaKaryawan || isNaN(bulanIndex) || isNaN(tahun)) {
        alert("Harap isi semua data!");
        return;
    }

    const startDate = new Date(tahun, bulanIndex - 1, 21);
    const endDate = new Date(tahun, bulanIndex, 20);

    generateTable(startDate, endDate);

    document.getElementById("gajiForm").style.display = "block";
});

function generateTable(startDate, endDate) {
    const tbody = document.querySelector("#tabelTanggal tbody");
    tbody.innerHTML = "";

    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
        const row = createRow(currentDate);
        tbody.appendChild(row);
        currentDate.setDate(currentDate.getDate() + 1);
    }
}

function createRow(date) {
    const row = document.createElement("tr");

    // Format tanggal
    const options = { day: "numeric", month: "numeric", year: "numeric" };
    const tanggalCell = document.createElement("td");
    tanggalCell.textContent = date.toLocaleDateString("id-ID", options);
    row.appendChild(tanggalCell);

    // Status
    const statusCell = document.createElement("td");
    const statusSelect = document.createElement("select");
    ["Masuk", "Libur", "Izin"].forEach((opt) => {
        const option = document.createElement("option");
        option.value = opt;
        option.textContent = opt;
        statusSelect.appendChild(option);
    });
    statusSelect.addEventListener("change", updateRow);
    statusCell.appendChild(statusSelect);
    row.appendChild(statusCell);

    // Jam Kerja
    const jamKerjaCell = document.createElement("td");
    const jamKerjaInput = document.createElement("input");
    jamKerjaInput.type = "number";
    jamKerjaInput.min = 0;
    jamKerjaInput.max = 12;
    jamKerjaInput.value = 0;
    jamKerjaInput.addEventListener("input", updateRow);
    jamKerjaCell.appendChild(jamKerjaInput);
    row.appendChild(jamKerjaCell);

    // Istirahat
    const istirahatCell = document.createElement("td");
    const istirahatInput = document.createElement("input");
    istirahatInput.type = "number";
    istirahatInput.min = 0;
    istirahatInput.max = 3;
    istirahatInput.value = 0;
    istirahatInput.addEventListener("input", updateRow);
    istirahatCell.appendChild(istirahatInput);
    row.appendChild(istirahatCell);

    // Total Jam
    const totalJamCell = document.createElement("td");
    totalJamCell.textContent = "0";
    row.appendChild(totalJamCell);

    // Upah Perhari
    const upahCell = document.createElement("td");
    upahCell.textContent = "Rp 0";
    row.appendChild(upahCell);

    // Simpan reference
    row.statusSelect = statusSelect;
    row.jamKerjaInput = jamKerjaInput;
    row.istirahatInput = istirahatInput;
    row.totalJamCell = totalJamCell;
    row.upahCell = upahCell;

    return row;
}

function updateRow() {
    const row = this.closest("tr");
    const status = row.statusSelect.value;
    const jamKerja = parseInt(row.jamKerjaInput.value) || 0;
    const istirahat = parseInt(row.istirahatInput.value) || 0;

    let totalJam = 0;
    let upah = 0;
    const upahPerJam = 30000;

    if (status === "Masuk") {
        totalJam = Math.max(jamKerja - istirahat, 0);
        upah = totalJam * upahPerJam;
    }

    row.totalJamCell.textContent = totalJam;
    row.upahCell.textContent = "Rp " + upah.toLocaleString("id-ID");
}

document.getElementById("gajiForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const namaKaryawan = document.getElementById("nama").value;
    const bulanSelect = document.getElementById("bulan");
    const bulanIndex = parseInt(bulanSelect.value);
    const tahun = parseInt(document.getElementById("tahun").value);

    const startDate = new Date(tahun, bulanIndex - 1, 21);
    const endDate = new Date(tahun, bulanIndex, 20);

    let totalGaji = 0;
    let totalJamKerja = 0;
    let hariMasuk = 0;
    let hariLibur = 0;
    let hariIzin = 0;
    const upahPerJam = 30000;

    document.querySelectorAll("#tabelTanggal tbody tr").forEach((row) => {
        const status = row.statusSelect.value;
        const jamKerja = parseInt(row.totalJamCell.textContent) || 0;
        const upahText = row.upahCell.textContent.replace(/[^\d]/g, "");
        const upah = parseInt(upahText) || 0;

        if (status === "Masuk") {
            hariMasuk++;
            totalJamKerja += jamKerja;
        } else if (status === "Libur") {
            hariLibur++;
        } else if (status === "Izin") {
            hariIzin++;
        }

        totalGaji += upah;
    });

    const hasilDiv = document.getElementById("hasil");
    hasilDiv.innerHTML = `
    <p><strong>Nama:</strong> ${namaKaryawan}</p>
    <p><strong>Periode:</strong> ${startDate.toLocaleDateString(
      "id-ID"
    )} - ${endDate.toLocaleDateString("id-ID")}</p>
    <p><strong>Jumlah hari masuk:</strong> ${hariMasuk} hari</p>
    <p><strong>Jumlah jam kerja total:</strong> ${totalJamKerja} jam</p>
    <p><strong>Jumlah hari libur:</strong> ${hariLibur} hari</p>
    <p><strong>Jumlah hari izin:</strong> ${hariIzin} hari</p>
    <p><strong>Upah per jam:</strong> Rp ${upahPerJam.toLocaleString(
      "id-ID"
    )}</p>
    <h3>Total Gaji: Rp ${totalGaji.toLocaleString("id-ID")}</h3>
  `;

    document.getElementById("downloadPDF").style.display = "inline-block";

    // simpan data hasil untuk dipakai di PDF
    window.hasilGaji = {
        namaKaryawan,
        startDate,
        endDate,
        hariMasuk,
        totalJamKerja,
        hariLibur,
        hariIzin,
        upahPerJam,
        totalGaji,
    };
});

// Download PDF
document.getElementById("downloadPDF").addEventListener("click", function() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const data = window.hasilGaji;
    if (!data) {
        alert("Hitung gaji dulu sebelum download PDF!");
        return;
    }

    doc.setFontSize(14);
    doc.text("Laporan Gaji Karyawan Part-time", 14, 20);

    doc.setFontSize(12);
    doc.text(`Nama: ${data.namaKaryawan}`, 14, 30);
    doc.text(
        `Periode: ${data.startDate.toLocaleDateString(
      "id-ID"
    )} - ${data.endDate.toLocaleDateString("id-ID")}`,
        14,
        38
    );
    doc.text(`Jumlah hari masuk: ${data.hariMasuk} hari`, 14, 46);
    doc.text(`Jumlah jam kerja total: ${data.totalJamKerja} jam`, 14, 54);
    doc.text(`Jumlah hari libur: ${data.hariLibur} hari`, 14, 62);
    doc.text(`Jumlah hari izin: ${data.hariIzin} hari`, 14, 70);
    doc.text(
        `Upah per jam: Rp ${data.upahPerJam.toLocaleString("id-ID")}`,
        14,
        78
    );

    doc.setFontSize(14);
    doc.text(`Total Gaji: Rp ${data.totalGaji.toLocaleString("id-ID")}`, 14, 90);

    doc.save(`Slip-Gaji-${data.namaKaryawan}.pdf`);
});