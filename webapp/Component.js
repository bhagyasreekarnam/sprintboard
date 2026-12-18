sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel"
], function (UIComponent, JSONModel) {
    "use strict";

    return UIComponent.extend("sprintboard.Component", {
        metadata: {
            manifest: "json"
        },

        init: function () {
            UIComponent.prototype.init.apply(this, arguments);


            // Create a JSON model
            const oTaskModel = new JSONModel();

            // Load our local JSON data
            oTaskModel.loadData("model/mockData.json");

            // Set the model at component level
            this.setModel(oTaskModel, "taskModel");   
        }
    });
});