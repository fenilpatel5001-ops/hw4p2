/* 
File: index.js
Fenil Patel
*/

let nextTabId = 1;  

$(document).ready(function () {
    $("#tabs").tabs();

    $.validator.addMethod("minLessEqualMaxCol", function (value, element) {
        const minCol = parseInt($("#minCol").val(), 10);
        const maxCol = parseInt($("#maxCol").val(), 10);

        if (isNaN(minCol) || isNaN(maxCol)) {
            return true;
        }
        return minCol <= maxCol;
    }, "Minimum column must be less than or equal to maximum column.");

    $.validator.addMethod("minLessEqualMaxRow", function (value, element) {
        const minRow = parseInt($("#minRow").val(), 10);
        const maxRow = parseInt($("#maxRow").val(), 10);

        if (isNaN(minRow) || isNaN(maxRow)) {
            return true;
        }
        return minRow <= maxRow;
    }, "Minimum row must be less than or equal to maximum row.");

    $("#multForm").validate({
        rules: {
            minCol: {
                required: true,
                number: true,
                min: -50,
                max: 50
            },
            maxCol: {
                required: true,
                number: true,
                min: -50,
                max: 50,
                minLessEqualMaxCol: true
            },
            minRow: {
                required: true,
                number: true,
                min: -50,
                max: 50
            },
            maxRow: {
                required: true,
                number: true,
                min: -50,
                max: 50,
                minLessEqualMaxRow: true
            }
        },
        messages: {
            minCol: {
                required: "Please enter a minimum column value.",
                number: "Minimum column must be a number.",
                min: "Minimum column cannot be less than -50.",
                max: "Minimum column cannot be greater than 50."
            },
            maxCol: {
                required: "Please enter a maximum column value.",
                number: "Maximum column must be a number.",
                min: "Maximum column cannot be less than -50.",
                max: "Maximum column cannot be greater than 50.",
                minLessEqualMaxCol: "Minimum column must be less than or equal to maximum column."
            },
            minRow: {
                required: "Please enter a minimum row value.",
                number: "Minimum row must be a number.",
                min: "Minimum row cannot be less than -50.",
                max: "Minimum row cannot be greater than 50."
            },
            maxRow: {
                required: "Please enter a maximum row value.",
                number: "Maximum row must be a number.",
                min: "Maximum row cannot be less than -50.",
                max: "Maximum row cannot be greater than 50.",
                minLessEqualMaxRow: "Minimum row must be less than or equal to maximum row."
            }
        },
        errorPlacement: function (error, element) {
            error.insertAfter(element);
        },
        highlight: function (element) {
            $(element).addClass("error");
        },
        unhighlight: function (element) {
            $(element).removeClass("error");
        },
        submitHandler: function (form, event) {
            event.preventDefault();
            addCurrentTableAsTab();
        }
    });

    initSlider("#minColSlider", "#minCol");
    initSlider("#maxColSlider", "#maxCol");
    initSlider("#minRowSlider", "#minRow");
    initSlider("#maxRowSlider", "#maxRow");

    updatePreviewTable();

    $("#deleteSelectedTabs").on("click", function () {
        $("#tabList input[type='checkbox']:checked").each(function () {
            const tabId = $(this).val();
            deleteTab(tabId);
        });
    });

    $(document).on("click", ".delete-tab-btn", function () {
        const tabId = $(this).data("tab");
        deleteTab(tabId);
    });

    $("#minCol, #maxCol, #minRow, #maxRow").on("input", function () {
        syncSliderWithInput(this);
        updatePreviewTable();
    });
});


function initSlider(sliderSelector, inputSelector) {
    const $input = $(inputSelector);
    const startVal = parseInt($input.val(), 10) || 0;

    $(sliderSelector).slider({
        min: -50,
        max: 50,
        value: startVal,
        slide: function (event, ui) {
            $input.val(ui.value);
            updatePreviewTable();
        },
        change: function (event, ui) {
            $input.val(ui.value);
            updatePreviewTable();
        }
    });
}


function syncSliderWithInput(inputElement) {
    const id = $(inputElement).attr("id");
    const val = parseInt($(inputElement).val(), 10);

    if (isNaN(val)) {
        return;
    }

    const clamped = Math.max(-50, Math.min(50, val));
    $(inputElement).val(clamped);

    const sliderSelector = "#" + id + "Slider";
    $(sliderSelector).slider("value", clamped);
}


function updatePreviewTable() {
    const $form = $("#multForm");
    if ($form.valid()) {
        const params = getCurrentParams();
        const tableHtml = generateTableHTML(params.minCol, params.maxCol, params.minRow, params.maxRow);
        $("#previewTable").html(tableHtml);
    } else {
        $("#previewTable").html("<p>Please fix the input errors to see the table preview.</p>");
    }
}


function addCurrentTableAsTab() {
    const params = getCurrentParams();
    const tableHtml = generateTableHTML(params.minCol, params.maxCol, params.minRow, params.maxRow);

    const tabId = "tab-" + nextTabId++;
    const label = "Cols " + params.minCol + "–" + params.maxCol +
                  ", Rows " + params.minRow + "–" + params.maxRow;

    const $tabs = $("#tabs");
    const $tabList = $tabs.find("ul");
    const newTabHeader = $("<li data-tab='" + tabId + "'><a href='#" + tabId + "'>" + label + "</a></li>");
    $tabList.append(newTabHeader);

    const newTabContent = $(
        "<div id='" + tabId + "' class='table-tab'>" +
            "<button type='button' class='delete-tab-btn' data-tab='" + tabId + "'>Delete This Tab</button>" +
            "<div class='saved-table'>" + tableHtml + "</div>" +
        "</div>"
    );
    $tabs.append(newTabContent);

    $("#tabList").append(
        "<label class='tab-entry'>" +
            "<input type='checkbox' value='" + tabId + "'> " + label +
        "</label>"
    );

    $tabs.tabs("refresh");
    const tabCount = $tabList.find("li").length;
    $tabs.tabs("option", "active", tabCount - 1);
}


function deleteTab(tabId) {
    const $tabs = $("#tabs");
    const $tabList = $tabs.find("ul");

    $tabList.find("li[data-tab='" + tabId + "']").remove();
    // Remove the content div
    $("#" + tabId).remove();
    $("#tabList input[type='checkbox'][value='" + tabId + "']")
        .closest(".tab-entry")
        .remove();

    $tabs.tabs("refresh");
}


function getCurrentParams() {
    return {
        minCol: parseInt($("#minCol").val(), 10),
        maxCol: parseInt($("#maxCol").val(), 10),
        minRow: parseInt($("#minRow").val(), 10),
        maxRow: parseInt($("#maxRow").val(), 10)
    };
}


function generateTableHTML(minCol, maxCol, minRow, maxRow) {
    let rowSize = maxRow - minRow + 1;
    let colSize = maxCol - minCol + 1;

    let table = "<table>";
    table += "<tr><th></th>";

    for (let i = 0; i < colSize; i++) {
        table += "<th>" + (minCol + i) + "</th>";
    }
    table += "</tr>";

    for (let i = 0; i < rowSize; i++) {
        let rowNum = minRow + i;
        table += "<tr><td>" + rowNum + "</td>";
        for (let j = 0; j < colSize; j++) {
            let colNum = minCol + j;
            table += "<td>" + (rowNum * colNum)  + "</td>";
        }
        table += "</tr>";
    }
    table += "</table>";
    return table;
}
