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

    var data = {"OkPercent": 73.41372549019607, "KoPercent": 26.58627450980392};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.4792254901960784, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.524, 500, 1500, "1. Login"], "isController": false}, {"data": [0.50095, 500, 1500, "4. POST Submit C++"], "isController": false}, {"data": [0.5046, 500, 1500, "3. POST Submit Python3"], "isController": false}, {"data": [0.5199, 500, 1500, "2. GET Problem List"], "isController": false}, {"data": [0.495, 500, 1500, "0. Get CSRF Token"], "isController": false}, {"data": [0.3456, 500, 1500, "5. POST Code Run (IDE)"], "isController": false}, {"data": [0.52205, 500, 1500, "6. GET Submissions List"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 51000, 13559, 26.58627450980392, 1014.7357254902053, 259, 12795, 902.0, 1628.0, 3374.9500000000007, 7800.960000000006, 218.76957129743224, 102.20103871309871, 134.03155054006055], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["1. Login", 500, 0, 0.0, 943.6580000000001, 302, 4487, 706.5, 1845.6000000000008, 2368.6, 3253.1600000000026, 9.596928982725528, 5.248208073416507, 3.7581723848368522], "isController": false}, {"data": ["4. POST Submit C++", 10000, 2696, 26.96, 820.1426999999991, 263, 3549, 762.0, 1451.0, 1651.949999999999, 2161.9699999999993, 44.15927366826671, 20.84460889787285, 45.90977487602284], "isController": false}, {"data": ["3. POST Submit Python3", 10000, 2620, 26.2, 819.863199999999, 260, 4656, 762.0, 1457.8999999999996, 1644.0, 2203.949999999999, 44.15907866498274, 20.873358248253506, 33.14483846609024], "isController": false}, {"data": ["2. GET Problem List", 10000, 2684, 26.84, 774.1067000000002, 259, 4091, 721.0, 1370.0, 1573.0, 2108.99, 44.16219892420884, 19.737397764509492, 11.842369655269875], "isController": false}, {"data": ["0. Get CSRF Token", 500, 0, 0.0, 885.6020000000001, 786, 2078, 852.0, 948.9000000000001, 1023.55, 1817.8900000000056, 9.861543923316633, 4.661120370005128, 1.839409071634255], "isController": false}, {"data": ["5. POST Code Run (IDE)", 10000, 2863, 28.63, 1911.5574999999972, 261, 12795, 965.0, 5771.9, 7652.899999999998, 9949.96, 44.12614783142047, 21.75527679780958, 33.766500421404714], "isController": false}, {"data": ["6. GET Submissions List", 10000, 2696, 26.96, 758.0190999999982, 262, 4473, 712.0, 1344.8999999999996, 1527.949999999999, 1982.9799999999996, 44.196550901167676, 19.75067896951322, 12.02422412954893], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["500/Internal Server Error", 13559, 100.0, 26.58627450980392], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 51000, 13559, "500/Internal Server Error", 13559, "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": ["4. POST Submit C++", 10000, 2696, "500/Internal Server Error", 2696, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["3. POST Submit Python3", 10000, 2620, "500/Internal Server Error", 2620, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["2. GET Problem List", 10000, 2684, "500/Internal Server Error", 2684, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["5. POST Code Run (IDE)", 10000, 2863, "500/Internal Server Error", 2863, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["6. GET Submissions List", 10000, 2696, "500/Internal Server Error", 2696, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
