sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/m/MessageToast","sap/m/GroupHeaderListItem","sap/m/MessageBox"
], function (Controller, Filter, FilterOperator, Sorter, MessageToast,GroupHeaderListItem) {
    "use strict";

    return Controller.extend("sprintboard.controller.App", {
        onInit: function () {
            const oModel =  this.getOwnerComponent().getModel("taskModel");
             if (oModel.getProperty("/tasks")) {
        this.updateTaskCounts();
        } else {
            oModel.attachRequestCompleted(this.updateTaskCounts, this);
        }

        },
        updateTaskCounts: function () {
            const oModel = this.getView().getModel("taskModel");
            const aTasks = oModel.getProperty("/tasks") || [];
            console.log("All Tasks:", aTasks);
            console.log("Task Statuses:", aTasks.map(function (oTask) {
                return oTask.status;
            }));

            const iOpenCount = aTasks.filter(function (oTask) {
                return oTask.status === "Open";
            }).length;

            const iDoneCount = aTasks.filter(function (oTask) {
                return oTask.status === "Done";
            }).length;
            const oToday = new Date();
            oToday.setHours(0, 0, 0, 0);

            const oNextWeek = new Date(oToday);
            oNextWeek.setDate(oToday.getDate() + 7);

            const iDueThisWeekCount = aTasks.filter(function (oTask) {

                const oDueDate = new Date(oTask.dueDate + "T00:00:00");

                return oTask.status !== "Done" &&
                    oTask.dueDate &&
                    oDueDate >= oToday &&
                    oDueDate <= oNextWeek;

            }).length;

            oModel.setProperty("/totalCount", aTasks.length);
            oModel.setProperty("/openCount", iOpenCount);
            oModel.setProperty("/doneCount", iDoneCount);
            oModel.setProperty("/dueThisWeekCount", iDueThisWeekCount);
            console.log("Total:", aTasks.length);
            console.log("Open:", iOpenCount);
            console.log("Done:", iDoneCount);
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
        getGroupHeader: function (oGroup) {
            return new GroupHeaderListItem({
                title: oGroup.key
            });
        },
        onTaskPress: function (oEvent) {

            // Get the clicked table row
            const oItem = oEvent.getParameter("listItem");

            // Get the selected task's binding context
            const oContext = oItem.getBindingContext("taskModel");
             const sTaskId = oContext.getProperty("id");
             const aTasks = this.getView()
                    .getModel("taskModel")
                    .getProperty("/tasks");

                const oTask = aTasks.find(function (oTask) {
                    return oTask.id === sTaskId;
                });

                if (!oTask) {
                    MessageBox.error("Task not found!");
                    return;
                }

            // Get the Details View
            const oDetailsView = this.byId("detailsView");

            // Pass the selected task's context to Details View
            oDetailsView.setBindingContext(oContext, "taskModel");

            // Navigate to Details View
            this.byId("app").to(oDetailsView.getId());

        },
        onAddTask: async function () {
                if (!this._pTaskDialog) {
                this._pTaskDialog = this.loadFragment({
                    name: "sprintboard.view.TaskDialog"
                });
            }

            const oDialog = await this._pTaskDialog;
            this.byId("titleInput").setValue("");
            this.byId("titleInput").setValueState("None");

            this.byId("categoryInput").setSelectedKey("Onboarding");

            this.byId("priorityInput").setSelectedIndex(1);

            this.byId("statusInput").setSelectedKey("Open");

            this.byId("dueDateInput").setValue("");
            this.byId("dueDateInput").setValueState("None");

            this.byId("descriptionInput").setValue("");
            this.byId("descriptionCounter").setText("0/250 characters");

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

            const oDatePicker = this.byId("dueDateInput");
            const oDate = oDatePicker.getDateValue();
            const sDueDate = oDatePicker.getValue();
            if (!sDueDate || !oDatePicker.isValidValue() || !oDate) {
                oDatePicker.setValueState("Error");
                oDatePicker.setValueStateText("Please enter a valid due date");
                return;
            }

            oDatePicker.setValueState("None");
             // Description validation
            const sDescription = this.byId("descriptionInput").getValue();

            if (sDescription.length > 250) {
                this.byId("descriptionInput").setValueState("Error");
                this.byId("descriptionInput").setValueStateText(
                    "Description cannot exceed 250 characters"
                );
                return;
            }

            this.byId("descriptionInput").setValueState("None");

    // Create task object
          
     
            const oNewTask = {
                id: "T" + Date.now(),

                title: sTitle,

                category: this.byId("categoryInput").getSelectedKey(),

                priority: this.byId("priorityInput").getSelectedButton().getText(),

                status: this.byId("statusInput").getSelectedKey(),

                dueDate: sDueDate,
                description :sDescription,
                favorite: this.byId("favoriteInput").getSelected()
    };
            const oModel = this.getView().getModel("taskModel");

            const aTasks = oModel.getProperty("/tasks");

            aTasks.push(oNewTask);

            oModel.setProperty("/tasks", aTasks);
              const aFavoriteTasks = aTasks.filter(function (oTask) {
        return oTask.favorite === true;
    });

    // Update favorite tasks list
    oModel.setProperty("/favoriteTasks", aFavoriteTasks);

    // Update favorite count
    oModel.setProperty("/favoriteCount", aFavoriteTasks.length);
            this.updateTaskCounts();
            this.byId("taskDialog").close();

            MessageToast.show("Task added successfully!");

        },
        onCancelTask: function () {
            this.byId("taskDialog").close();
        },
        onDescriptionChange: function (oEvent) {

            const sDescription = oEvent.getParameter("value");

            this.byId("descriptionCounter").setText(
                sDescription.length + "/250 characters"
            );

        },

        

    });
});
