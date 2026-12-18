sap.ui.define([
    "sap/ui/core/mvc/Controller","sap/m/MessageToast","sap/m/MessageBox"
], function (Controller,MessageToast,MessageBox) {
    "use strict";

    return Controller.extend("sprintboard.controller.Details", {

      

        onNavBack: function () {
        const oRootView = this.getOwnerComponent().getRootControl();

        const oApp = oRootView.byId("app");

        oApp.back();
        },
        onMarkDone: function () {
            const oContext = this.getView().getBindingContext("taskModel");

            oContext.setProperty("status", "Done");

            MessageToast.show("Task marked as Done!");
        },
        

        onEditTask: async function () {
            //loads the fragment and opens the dialog
            const oDialog = await this.loadFragment({
                name: "sprintboard.view.TaskDialog"
            });
            // Get the binding context of the selected task
            const oContext = this.getView().getBindingContext("taskModel");

            this.byId("titleInput").setValue(
                oContext.getProperty("title")
            );
            this.byId("categoryInput").setSelectedKey(
                oContext.getProperty("category")
            );
            const sPriority = oContext.getProperty("priority");

            const iPriorityIndex = ["Low", "Medium", "High"].indexOf(sPriority);

            this.byId("priorityInput").setSelectedIndex(iPriorityIndex);
            this.byId("statusInput").setSelectedKey(
                oContext.getProperty("status")
            );
            this.byId("dueDateInput").setValue(
                oContext.getProperty("dueDate")
            );
            this.byId("descriptionInput").setValue(
                oContext.getProperty("description") || ""
            );
            this.byId("favoriteInput").setSelected(
                oContext.getProperty("favorite")
            );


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
            
            const oContext = this.getView().getBindingContext("taskModel");

            oContext.setProperty("title", sTitle);

            oContext.setProperty(
                "category",
                this.byId("categoryInput").getSelectedKey()
            );

            oContext.setProperty(
                "priority",
                this.byId("priorityInput").getSelectedButton().getText()
            );

            oContext.setProperty(
                "status",
                this.byId("statusInput").getSelectedKey()
            );

            // oContext.setProperty(
            //     "dueDate",
            //     this.byId("dueDateInput").getValue()
            // );

            oContext.setProperty(
                "description",
                this.byId("descriptionInput").getValue()
            );

            oContext.setProperty(
                "favorite",
                this.byId("favoriteInput").getSelected()
            );

            this.byId("taskDialog").close();

            MessageToast.show("Task updated successfully!");

        },
        onCancelTask: function () {
            this.byId("taskDialog").close();
        },
        onDeleteTask: function () {
            MessageBox.confirm(
                "Are you sure you want to delete this task?",
                {
                    title: "Confirm Delete",
                    actions: [
                        MessageBox.Action.DELETE,
                        MessageBox.Action.CANCEL
                    ],
                    emphasizedAction: MessageBox.Action.DELETE,

                    onClose: function (sAction) {
                        if (sAction === MessageBox.Action.DELETE) {
                            const oContext = this.getView().getBindingContext("taskModel");
                            const sTaskId = oContext.getProperty("id");

                            const oModel = this.getView().getModel("taskModel");
                            const aTasks = oModel.getProperty("/tasks");
                            const iIndex = aTasks.findIndex(function (oTask) {
                                return oTask.id === sTaskId;
                            });

                            if (iIndex !== -1) {
                                aTasks.splice(iIndex, 1);
                                oModel.setProperty("/tasks", aTasks);

                                MessageToast.show("Task deleted successfully!");
                                this.onNavBack();
                            }
                        }
                    }.bind(this)
                }
            );
        },







    });
});