sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/m/MessageToast"
], function (Controller, Filter, FilterOperator, Sorter, MessageToast) {
    "use strict";

    return Controller.extend("sprintboard.controller.App", {

        onInit: function () {
            console.log("SprintBoard Lite started!");
        },

        onSearch: function () {
            this.applyFilters();
        },

        onStatusChange: function () {
            this.applyFilters();
        },
        onCategoryChange: function () {
            this.applyFilters();
        },

            applyFilters: function () {

                const aFilters = [];

                // Get search value
                const sQuery = this.byId("searchField").getValue();

                // Get selected status
                const sStatus = this.byId("statusFilter").getSelectedKey();
                // Get selected category
                const sCategory = this.byId("categoryFilter").getSelectedKey();

                // Search filter
                if (sQuery) {

                    const oSearchFilter = new Filter({
                        filters: [
                            new Filter("title", FilterOperator.Contains, sQuery),
                            new Filter("category", FilterOperator.Contains, sQuery)
                        ],
                        and: false
                    });

                    aFilters.push(oSearchFilter);
                }

                // Status filter
                if (sStatus !== "All") {

                    const oStatusFilter = new Filter(
                        "status",
                        FilterOperator.EQ,
                        sStatus
                    );

                    aFilters.push(oStatusFilter);
                }
                // Category filter

                if (sCategory !== "All") {
                    const oCategoryFilter = new Filter(
                        "category",
                        FilterOperator.EQ,
                        sCategory
                    );

                    aFilters.push(oCategoryFilter);
                }

                // Apply all filters
                const oBinding = this.byId("taskTable").getBinding("items");

                oBinding.filter(aFilters);
            },
        onSortChange: function (oEvent) {
            
                const sSortKey = oEvent.getParameter("selectedItem").getKey();

                let sPath;
                //title,duedate
                let bDescending = false;

                switch (sSortKey) {

                    case "titleAsc":
                        sPath = "title";
                        break;

                    case "titleDesc":
                        sPath = "title";
                        bDescending = true;
                        break;

                    case "dateAsc":
                        sPath = "dueDate";
                        break;

                    case "dateDesc":
                        sPath = "dueDate";
                        bDescending = true;
                        break;
                }

                const oSorter = new Sorter(sPath, bDescending);

                const oBinding = this.byId("taskTable").getBinding("items");

                oBinding.sort(oSorter);
        },
        onGroupChange: function (oEvent) {
            const sGroupKey = oEvent.getParameter("selectedItem").getKey();

            let oSorter;

            if (sGroupKey === "none") {
                oSorter = new Sorter("title", false);
                //false-ascending order(a-z)
            } else {
                oSorter = new Sorter(
                    sGroupKey,
                    false,
                    true
                );
                //category/status, false-ascending order(a-z), true-grouping enabled
            }

            const oBinding = this.byId("taskTable").getBinding("items");
            oBinding.sort(oSorter);
        },
        onTaskPress: function (oEvent) {

            // Get the clicked table row
            const oItem = oEvent.getParameter("listItem");

            // Get the selected task's binding context
            const oContext = oItem.getBindingContext("taskModel");

            // Get the Details View
            const oDetailsView = this.byId("detailsView");

            // Pass the selected task's context to Details View
            oDetailsView.setBindingContext(oContext, "taskModel");

            // Navigate to Details View
            this.byId("app").to(oDetailsView.getId());

        },
        onAddTask: async function () {

            const oDialog = await this.loadFragment({
                name: "sprintboard.view.TaskDialog"
            });
            this.byId("titleInput").setValue("");

            this.byId("categoryInput").setSelectedKey("Onboarding");

            this.byId("priorityInput").setSelectedIndex(1);

            this.byId("statusInput").setSelectedKey("Open");

            this.byId("dueDateInput").setValue("");

            this.byId("descriptionInput").setValue("");

            this.byId("favoriteInput").setSelected(false);

            oDialog.open();

        },
        onSaveTask: function () {

            const sTitle = this.byId("titleInput").getValue().trim();

            if (sTitle.length < 4 || sTitle.length > 70) {
                this.byId("titleInput").setValueState("Error");
                this.byId("titleInput").setValueStateText(
                    "Title must contain 4 to 70 characters"
                );
                return;
            }

            this.byId("titleInput").setValueState("None");

            const sDueDate = this.byId("dueDateInput").getValue();

            if (!sDueDate || !this.byId("dueDateInput").isValidValue()) {
                this.byId("dueDateInput").setValueState("Error");
                this.byId("dueDateInput").setValueStateText(
                    "Please enter a valid due date"
                );
                return;
            }

            this.byId("dueDateInput").setValueState("None");

            const oNewTask = {
                id: "T" + Date.now(),

                title: sTitle,

                category: this.byId("categoryInput").getSelectedKey(),

                priority: this.byId("priorityInput").getSelectedButton().getText(),

                status: this.byId("statusInput").getSelectedKey(),

                dueDate: sDueDate,

                description: this.byId("descriptionInput").getValue(),

                favorite: this.byId("favoriteInput").getSelected()
            };
            const oModel = this.getView().getModel("taskModel");

            const aTasks = oModel.getProperty("/tasks");

            aTasks.push(oNewTask);

            oModel.setProperty("/tasks", aTasks);
            this.byId("taskDialog").close();

            MessageToast.show("Task added successfully!");

        },
        onCancelTask: function () {
            this.byId("taskDialog").close();
        },

    });
});