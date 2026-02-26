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

    var data = {"OkPercent": 35.254901960784316, "KoPercent": 64.74509803921569};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.3082843137254902, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "1. Login"], "isController": false}, {"data": [0.0, 500, 1500, "4. POST Submit C++"], "isController": false}, {"data": [0.0, 500, 1500, "3. POST Submit Python3"], "isController": false}, {"data": [0.5315, 500, 1500, "2. GET Problem List"], "isController": false}, {"data": [0.365, 500, 1500, "0. Get CSRF Token"], "isController": false}, {"data": [0.49225, 500, 1500, "5. POST Code Run (IDE)"], "isController": false}, {"data": [0.53025, 500, 1500, "6. GET Submissions List"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 10200, 6604, 64.74509803921569, 727.6192156862762, 0, 49212, 295.0, 795.7999999999993, 1127.8999999999978, 10002.0, 28.704094554664415, 20.578849967461657, 13.90302364746025], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["1. Login", 100, 100, 100.0, 1171.4399999999998, 242, 6963, 377.5, 5150.9, 6347.249999999998, 6963.0, 4.231729507849859, 6.982229711501841, 1.2025715691253016], "isController": false}, {"data": ["4. POST Submit C++", 2000, 2000, 100.0, 842.6194999999997, 0, 44459, 286.0, 849.8000000000002, 1477.9499999999998, 10005.0, 5.937942562281595, 6.806697192021186, 5.1890224559998455], "isController": false}, {"data": ["3. POST Submit Python3", 2000, 2000, 100.0, 787.697500000001, 0, 49212, 297.0, 755.0, 1019.9499999999998, 13924.550000000007, 5.935739682200497, 7.030359059385591, 3.518177831793009], "isController": false}, {"data": ["2. GET Problem List", 2000, 806, 40.3, 637.7920000000012, 0, 32793, 310.5, 688.0, 972.9499999999998, 6525.66, 5.931725835631877, 2.386644950989115, 1.0798521517335469], "isController": false}, {"data": ["0. Get CSRF Token", 100, 2, 2.0, 2304.3899999999994, 725, 8441, 995.0, 7217.800000000001, 7838.049999999999, 8438.939999999999, 4.097185233744417, 2.3893311857254065, 0.7642210738722498], "isController": false}, {"data": ["5. POST Code Run (IDE)", 2000, 870, 43.5, 642.634000000001, 0, 31931, 287.0, 816.0, 1032.9499999999998, 6329.870000000001, 5.929650624985175, 2.438563028850715, 3.628390277744835], "isController": false}, {"data": ["6. GET Submissions List", 2000, 826, 41.3, 626.3234999999994, 0, 30899, 280.0, 687.0, 910.9499999999998, 4898.98, 5.928103955230959, 2.3734443590015295, 1.1034870265297474], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["503/Service Temporarily Unavailable", 3964, 60.02422774076317, 38.86274509803921], "isController": false}, {"data": ["Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Read timed out", 4, 0.06056935190793458, 0.0392156862745098], "isController": false}, {"data": ["Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: app.nexuscode.codes: nodename nor servname provided, or not known", 1, 0.015142337976983646, 0.00980392156862745], "isController": false}, {"data": ["Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: app.nexuscode.codes", 138, 2.0896426408237434, 1.3529411764705883], "isController": false}, {"data": ["403/Forbidden", 2374, 35.94791035735918, 23.274509803921568], "isController": false}, {"data": ["Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Connect timed out", 37, 0.5602665051483949, 0.3627450980392157], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: Network is unreachable", 22, 0.3331314354936402, 0.21568627450980393], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 64, 0.9691096305269533, 0.6274509803921569], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 10200, 6604, "503/Service Temporarily Unavailable", 3964, "403/Forbidden", 2374, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: app.nexuscode.codes", 138, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 64, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Connect timed out", 37], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["1. Login", 100, 100, "403/Forbidden", 99, "503/Service Temporarily Unavailable", 1, "", "", "", "", "", ""], "isController": false}, {"data": ["4. POST Submit C++", 2000, 2000, "403/Forbidden", 1111, "503/Service Temporarily Unavailable", 828, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: app.nexuscode.codes", 20, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 16, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Connect timed out", 15], "isController": false}, {"data": ["3. POST Submit Python3", 2000, 2000, "403/Forbidden", 1164, "503/Service Temporarily Unavailable", 772, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: app.nexuscode.codes", 29, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 16, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Connect timed out", 10], "isController": false}, {"data": ["2. GET Problem List", 2000, 806, "503/Service Temporarily Unavailable", 758, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: app.nexuscode.codes", 33, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 10, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Connect timed out", 5, "", ""], "isController": false}, {"data": ["0. Get CSRF Token", 100, 2, "503/Service Temporarily Unavailable", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["5. POST Code Run (IDE)", 2000, 870, "503/Service Temporarily Unavailable", 822, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: app.nexuscode.codes", 26, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 9, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Connect timed out", 6, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Network is unreachable", 6], "isController": false}, {"data": ["6. GET Submissions List", 2000, 826, "503/Service Temporarily Unavailable", 781, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: app.nexuscode.codes", 30, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 13, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to app.nexuscode.codes:443 [app.nexuscode.codes/66.42.92.200] failed: Connect timed out", 1, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Network is unreachable", 1], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
