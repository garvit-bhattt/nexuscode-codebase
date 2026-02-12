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

    var data = {"OkPercent": 98.11428571428571, "KoPercent": 1.8857142857142857};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7659134199134199, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.37866666666666665, 500, 1500, "1. Login"], "isController": false}, {"data": [0.7589777777777778, 500, 1500, "4. POST Submit C++"], "isController": false}, {"data": [0.7506222222222222, 500, 1500, "3. POST Submit Python3"], "isController": false}, {"data": [0.7823555555555556, 500, 1500, "2. GET Problem List"], "isController": false}, {"data": [0.05333333333333334, 500, 1500, "0. Get CSRF Token"], "isController": false}, {"data": [0.8006666666666666, 500, 1500, "5. POST Code Run (IDE)"], "isController": false}, {"data": [0.8102666666666667, 500, 1500, "6. GET Submissions List"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 57750, 1089, 1.8857142857142857, 1027.0018008657992, 257, 32610, 294.0, 415.0, 759.9500000000007, 1064.9900000000016, 328.7806933145079, 129.16542276784952, 189.88722381888027], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["1. Login", 750, 34, 4.533333333333333, 2271.9639999999986, 292, 30957, 904.0, 7869.0, 8256.0, 12985.270000000002, 7.891248079796299, 3.324496505492309, 3.064064768733823], "isController": false}, {"data": ["4. POST Submit C++", 11250, 500, 4.444444444444445, 928.5237333333399, 260, 28701, 332.0, 2570.7999999999993, 4188.349999999997, 8993.47, 67.90197971994205, 29.147950397603815, 68.27868245639183], "isController": false}, {"data": ["3. POST Submit Python3", 11250, 505, 4.488888888888889, 975.094133333334, 258, 21132, 335.0, 2358.0, 4553.0, 9427.449999999999, 67.5148532677189, 29.073255491208066, 48.36047328849847], "isController": false}, {"data": ["2. GET Problem List", 11250, 9, 0.08, 976.3604444444504, 259, 26580, 338.0, 2551.699999999999, 4284.499999999989, 9368.00999999999, 67.49095621186761, 24.222240547891584, 15.852307431429189], "isController": false}, {"data": ["0. Get CSRF Token", 750, 33, 4.4, 5981.876, 908, 32610, 3985.5, 13630.899999999998, 14862.3, 17336.07000000001, 8.497716946713648, 5.1127045117211845, 1.5152823472677008], "isController": false}, {"data": ["5. POST Code Run (IDE)", 11250, 3, 0.02666666666666667, 943.7588444444505, 257, 27404, 329.0, 2166.499999999998, 4559.0, 9456.939999999999, 70.01101506637045, 26.03757053609768, 51.20509012167915], "isController": false}, {"data": ["6. GET Submissions List", 11250, 5, 0.044444444444444446, 897.9494222222238, 258, 26743, 324.0, 2100.0, 4253.0, 9101.0, 73.53854400219635, 26.312595344765036, 17.566436712320485], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 4, 0.3673094582185491, 0.006926406926406926], "isController": false}, {"data": ["Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Read timed out", 61, 5.601469237832874, 0.10562770562770563], "isController": false}, {"data": ["403/Forbidden", 1023, 93.93939393939394, 1.7714285714285714], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 1, 0.09182736455463728, 0.0017316017316017316], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 57750, 1089, "403/Forbidden", 1023, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Read timed out", 61, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 4, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["1. Login", 750, 34, "403/Forbidden", 33, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 1, "", "", "", "", "", ""], "isController": false}, {"data": ["4. POST Submit C++", 11250, 500, "403/Forbidden", 495, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Read timed out", 4, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1, "", "", "", ""], "isController": false}, {"data": ["3. POST Submit Python3", 11250, 505, "403/Forbidden", 495, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Read timed out", 9, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1, "", "", "", ""], "isController": false}, {"data": ["2. GET Problem List", 11250, 9, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Read timed out", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["0. Get CSRF Token", 750, 33, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Read timed out", 31, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 2, "", "", "", "", "", ""], "isController": false}, {"data": ["5. POST Code Run (IDE)", 11250, 3, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Read timed out", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["6. GET Submissions List", 11250, 5, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Read timed out", 5, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
