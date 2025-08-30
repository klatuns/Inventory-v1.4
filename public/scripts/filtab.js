////TABLE SORTING 

function sortTable(n) {
    var table, rows, switching, i, x, y, shouldSwitch, dir, switchcount = 0;
    table = document.getElementById("myTable");
    switching = true;
    //Set the sorting direction to ascending:
    dir = "asc";
    /*Make a loop that will continue until
    no switching has been done:*/
    while (switching) {
        //start by saying: no switching is done:
        switching = false;
        rows = table.rows;
        /*Loop through all table rows (except the
        first, which contains table headers):*/
        for (i = 1; i < (rows.length - 1); i++) {
            //start by saying there should be no switching:
            shouldSwitch = false;
            /*Get the two elements you want to compare,
            one from current row and one from the next:*/
            x = rows[i].getElementsByTagName("TD")[n];
            y = rows[i + 1].getElementsByTagName("TD")[n];
            /*check if the two rows should switch place,
            based on the direction, asc or desc:*/
            if (dir == "asc") {
                if (x.innerHTML.toLowerCase() > y.innerHTML.toLowerCase()) {
                    //if so, mark as a switch and break the loop:
                    shouldSwitch = true;
                    break;
                }
            } else if (dir == "desc") {
                if (x.innerHTML.toLowerCase() < y.innerHTML.toLowerCase()) {
                    //if so, mark as a switch and break the loop:
                    shouldSwitch = true;
                    break;
                }
            }
        }
        if (shouldSwitch) {
            /*If a switch has been marked, make the switch
            and mark that a switch has been done:*/
            rows[i].parentNode.insertBefore(rows[i + 1], rows[i]);
            switching = true;
            //Each time a switch is done, increase this count by 1:
            switchcount++;
        } else {
            /*If no switching has been done AND the direction is "asc",
            set the direction to "desc" and run the while loop again.*/
            if (switchcount == 0 && dir == "asc") {
                dir = "desc";
                switching = true;
            }
        }
    }
}



//DATE RANGE PICKER 

$(document).ready(function() {
    // Initialize DateRangePicker
    $('#date-range').daterangepicker();
    var tableRows = document.querySelectorAll("tr#histsum");

    // Handle date range selection event
    $('#date-range').on('apply.daterangepicker', function(ev, picker) {
        var startDate = picker.startDate.format('YYYY-MM-DD');
        var endDate = picker.endDate.format('YYYY-MM-DD');
        filterTableByDate(startDate, endDate);
    });

    // Handling the clear button
    $('#clear-button').click(function() {
        $('#date-range').val('');
        tableRows.forEach(function(row) {
            row.style.display = "table-row";
        });
    });

    function filterTableByDate(startDate, endDate) {
        var rows = document.querySelectorAll("tr#histsum");
        rows.forEach(function(row) {
            var date = row.getAttribute("data-sortable-date");
            if (date >= startDate && date <= endDate) {
                row.style.display = "table-row";
            } else {
                row.style.display = "none";
            }
        });
    }
});






//History table export 
$(document).ready(function() {
    // Initialize tableexport.js for your table with CSV format only
    $("#mTable").tableExport({
        formats: ["csv", "xlsx"], // Include both CSV and Excel formats
        exportButtons: true, // Hide the default export buttons
        xlsx: {
            filename: 'exported-data', // Set the default filename for Excel
            sheetname: 'Sheet1' // Set the default sheet name for Excel
        },
        fileName: "Product List", // (id, String), filename for the downloaded file
        bootstrap: true, // (Boolean), style buttons using bootstrap
        position: "bottom"
    });


});

//Products page table export
$(document).ready(function() {
    // Initialize tableexport.js for your table with CSV format only
    $("#myTable").tableExport({
        formats: ["csv", "xlsx"], // Include both CSV and Excel formats
        exportButtons: true, // Hide the default export buttons
        xlsx: {
            filename: 'Product List', // Set the default filename for Excel
            sheetname: 'Sheet1' // Set the default sheet name for Excel
        },
        fileName: "Product List", // (id, String), filename for the downloaded file
        bootstrap: true, // (Boolean), style buttons using bootstrap
        position: "bottom", // (top, bottom), position of the caption element relative to table
        trimWhitespace: true
    });

    // Handle the export button
    // $("#export-csv").click(function() {
    //     $("#myTable").tableExport({ type: 'csv' });
    // });
});


//Modal
$('#myModal').on('shown.bs.modal', function() {
    $('#myInput').trigger('focus')
})

//Bact to top button
window.onscroll = function() {
    scrollFunction()
};

function scrollFunction() {
    if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
        document.getElementById("topBtn").style.display = "block";
    } else {
        document.getElementById("topBtn").style.display = "none";
    }
}

function topFunction() {
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
}