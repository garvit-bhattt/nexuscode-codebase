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

    var data = {"OkPercent": 55.833333333333336, "KoPercent": 44.166666666666664};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.5108823529411765, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.69, 500, 1500, "1. Login"], "isController": false}, {"data": [0.4795, 500, 1500, "4. POST Submit C++"], "isController": false}, {"data": [0.4825, 500, 1500, "3. POST Submit Python3"], "isController": false}, {"data": [0.54125, 500, 1500, "2. GET Problem List"], "isController": false}, {"data": [0.45, 500, 1500, "0. Get CSRF Token"], "isController": false}, {"data": [0.518, 500, 1500, "5. POST Code Run (IDE)"], "isController": false}, {"data": [0.52725, 500, 1500, "6. GET Submissions List"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 10200, 4505, 44.166666666666664, 343.94098039215834, 226, 1849, 270.0, 566.8999999999996, 747.9499999999989, 1023.9299999999985, 32.9646890007821, 15.538393838956182, 20.185191057843333], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["1. Login", 100, 18, 18.0, 513.3500000000001, 231, 1295, 431.0, 807.3000000000001, 1067.3999999999987, 1294.98, 4.863813229571985, 3.0361784107490273, 1.8799778088521402], "isController": false}, {"data": ["4. POST Submit C++", 2000, 977, 48.85, 325.2474999999999, 226, 1847, 271.0, 470.9000000000001, 627.8499999999995, 934.94, 6.858146105944641, 3.602244590851576, 7.125238749211313], "isController": false}, {"data": ["3. POST Submit Python3", 2000, 950, 47.5, 341.12849999999986, 227, 1849, 273.0, 539.8000000000002, 745.7999999999993, 1084.88, 6.858569439586291, 3.6091580709501865, 5.143123341083517], "isController": false}, {"data": ["2. GET Problem List", 2000, 862, 43.1, 313.86100000000033, 227, 1739, 262.5, 431.0, 680.7999999999993, 932.8100000000002, 6.859086918349429, 2.8346047472597946, 1.841504077727173], "isController": false}, {"data": ["0. Get CSRF Token", 100, 8, 8.0, 831.8999999999999, 693, 1629, 754.0, 1293.0000000000002, 1455.5499999999997, 1628.85, 4.791107704101188, 2.218133144883097, 0.8936538784016865], "isController": false}, {"data": ["5. POST Code Run (IDE)", 2000, 825, 41.25, 370.6084999999997, 227, 1849, 315.0, 604.9000000000001, 752.9499999999998, 1036.96, 6.856335768475254, 3.239270477303814, 5.241882955492096], "isController": false}, {"data": ["6. GET Submissions List", 2000, 865, 43.25, 335.99099999999925, 226, 1315, 264.0, 613.8000000000002, 765.0, 887.0, 6.857558229241314, 2.828136706066196, 1.8678809973632688], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["503/Service Temporarily Unavailable", 4228, 93.85127635960045, 41.450980392156865], "isController": false}, {"data": ["403/Forbidden", 277, 6.148723640399556, 2.715686274509804], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 10200, 4505, "503/Service Temporarily Unavailable", 4228, "403/Forbidden", 277, "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["1. Login", 100, 18, "503/Service Temporarily Unavailable", 14, "403/Forbidden", 4, "", "", "", "", "", ""], "isController": false}, {"data": ["4. POST Submit C++", 2000, 977, "503/Service Temporarily Unavailable", 839, "403/Forbidden", 138, "", "", "", "", "", ""], "isController": false}, {"data": ["3. POST Submit Python3", 2000, 950, "503/Service Temporarily Unavailable", 815, "403/Forbidden", 135, "", "", "", "", "", ""], "isController": false}, {"data": ["2. GET Problem List", 2000, 862, "503/Service Temporarily Unavailable", 862, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["0. Get CSRF Token", 100, 8, "503/Service Temporarily Unavailable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["5. POST Code Run (IDE)", 2000, 825, "503/Service Temporarily Unavailable", 825, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["6. GET Submissions List", 2000, 865, "503/Service Temporarily Unavailable", 865, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
