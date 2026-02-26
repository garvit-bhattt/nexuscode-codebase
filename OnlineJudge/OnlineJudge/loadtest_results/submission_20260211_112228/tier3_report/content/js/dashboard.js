/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 59.26923076923077, "KoPercent": 40.73076923076923};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.49884615384615383, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "1. Login"], "isController": false}, {"data": [0.0, 500, 1500, "4. POST Submit C++"], "isController": false}, {"data": [0.0, 500, 1500, "3. POST Submit Python3"], "isController": false}, {"data": [0.859, 500, 1500, "2. GET Problem List"], "isController": false}, {"data": [0.41, 500, 1500, "0. Get CSRF Token"], "isController": false}, {"data": [0.873, 500, 1500, "5. POST Code Run (IDE)"], "isController": false}, {"data": [0.821, 500, 1500, "6. GET Submissions List"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 2600, 1059, 40.73076923076923, 485.7219230769236, 229, 3456, 371.0, 907.6000000000004, 1065.0, 1512.9599999999991, 15.279377541665687, 13.550163371806024, 7.53581379580875], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["1. Login", 50, 50, 100.0, 396.5399999999999, 250, 1138, 357.5, 587.8, 678.6999999999996, 1138.0, 3.428649797709662, 5.702139263183159, 0.97435262806007], "isController": false}, {"data": ["4. POST Submit C++", 500, 500, 100.0, 440.914, 232, 2132, 367.0, 674.6000000000001, 1026.95, 1414.000000000001, 3.3107978360625343, 5.488772567225751, 2.984244533872773], "isController": false}, {"data": ["3. POST Submit Python3", 500, 500, 100.0, 451.7120000000001, 234, 1662, 373.0, 727.9000000000001, 989.1499999999999, 1206.8200000000002, 3.304976633815199, 5.435776403045205, 2.023652684963017], "isController": false}, {"data": ["2. GET Problem List", 500, 3, 0.6, 478.008, 229, 2633, 360.5, 883.1000000000004, 1068.95, 1586.960000000001, 3.328119279794988, 1.186195013229274, 0.6207722484773853], "isController": false}, {"data": ["0. Get CSRF Token", 50, 0, 0.0, 1201.6600000000008, 740, 2187, 1186.5, 1711.8999999999999, 1880.6, 2187.0, 3.1322433126605276, 1.841416478732068, 0.5842367897638289], "isController": false}, {"data": ["5. POST Code Run (IDE)", 500, 2, 0.4, 470.44199999999984, 231, 2738, 378.5, 850.1000000000004, 1024.35, 1400.98, 3.315935723901928, 1.2302639650633012, 2.078936264399451], "isController": false}, {"data": ["6. GET Submissions List", 500, 4, 0.8, 524.8580000000001, 229, 3456, 366.5, 995.9000000000001, 1163.1, 1628.0, 3.3116749789708635, 1.1803016604738346, 0.6306412313469907], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["503/Service Temporarily Unavailable", 18, 1.6997167138810199, 0.6923076923076923], "isController": false}, {"data": ["403/Forbidden", 1041, 98.30028328611898, 40.03846153846154], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 2600, 1059, "403/Forbidden", 1041, "503/Service Temporarily Unavailable", 18, "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["1. Login", 50, 50, "403/Forbidden", 50, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["4. POST Submit C++", 500, 500, "403/Forbidden", 498, "503/Service Temporarily Unavailable", 2, "", "", "", "", "", ""], "isController": false}, {"data": ["3. POST Submit Python3", 500, 500, "403/Forbidden", 493, "503/Service Temporarily Unavailable", 7, "", "", "", "", "", ""], "isController": false}, {"data": ["2. GET Problem List", 500, 3, "503/Service Temporarily Unavailable", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["5. POST Code Run (IDE)", 500, 2, "503/Service Temporarily Unavailable", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["6. GET Submissions List", 500, 4, "503/Service Temporarily Unavailable", 4, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
