sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment"
], function (Controller, MessageToast, MessageBox, Fragment) {
    "use strict";

    return Controller.extend("sprintboard.controller.Details", {

        onInit: function () {
            this.getView().attachModelContextChange(function () {
                const oContext = this.getView().getBindingContext("taskModel");

                if (!oContext) {
                    return;
                }

                const sTaskId = oContext.getProperty("id");

                if (!sTaskId) {
                    MessageBox.error("Task not found!");
                    this.onNavBack();
                }
            }, this);
        },

        onNavBack: function () {
            const oRootView = this.getOwnerComponent().getRootControl();
            const oApp = oRootView.byId("app");

            oApp.back();
        },

        onMarkDone: function () {
            const oContext = this.getView().getBindingContext("taskModel");

            oContext.setProperty("status", "Done");

            const oAppController = this.getOwnerComponent()
                .getRootControl()
                .getController();

            oAppController.updateTaskCounts();

            MessageToast.show("Task marked as Done!");
        },

        // Gets controls from the separately identified edit dialog
        _getDialogControl: function (sId) {
            return Fragment.byId(
                this.getView().createId("detailsEditDialog"),
                sId
            );
        },

        onEditTask: async function () {

            // Load the fragment only once, with its own unique ID
            if (!this._pEditDialog) {
                this._pEditDialog = this.loadFragment({
                    name: "sprintboard.view.TaskDialog",
                    id: "detailsEditDialog"
                });
            }

            const oDialog = await this._pEditDialog;

            const oContext = this.getView().getBindingContext("taskModel");

            if (!oContext) {
                MessageToast.show("Task context not found!");
                return;
            }

            this._getDialogControl("titleInput").setValue(
                oContext.getProperty("title")
            );

            this._getDialogControl("categoryInput").setSelectedKey(
                oContext.getProperty("category")
            );

            const sPriority = oContext.getProperty("priority");
            const iPriorityIndex = ["Low", "Medium", "High"].indexOf(sPriority);

            this._getDialogControl("priorityInput").setSelectedIndex(
                iPriorityIndex
            );

            this._getDialogControl("statusInput").setSelectedKey(
                oContext.getProperty("status")
            );

            this._getDialogControl("dueDateInput").setValue(
                oContext.getProperty("dueDate")
            );

            this._getDialogControl("descriptionInput").setValue(
                oContext.getProperty("description") || ""
            );

            this._getDialogControl("favoriteInput").setSelected(
                oContext.getProperty("favorite")
            );

            oDialog.open();
        },

        onSaveTask: function () {

            const oContext = this.getView().getBindingContext("taskModel");

            if (!oContext) {
                MessageToast.show("Task context not found!");
                return;
            }

            const sTitle = this._getDialogControl("titleInput")
                .getValue().trim();

            if (sTitle.length < 4 || sTitle.length > 70) {
                this._getDialogControl("titleInput").setValueState("Error");
                this._getDialogControl("titleInput").setValueStateText(
                    "Title must contain 4 to 70 characters"
                );
                return;
            }

            this._getDialogControl("titleInput").setValueState("None");

            const oDatePicker = this._getDialogControl("dueDateInput");
            const oDate = oDatePicker.getDateValue();
            const sDueDate = oDatePicker.getValue();

            if (!sDueDate || !oDatePicker.isValidValue() || !oDate) {
                oDatePicker.setValueState("Error");
                oDatePicker.setValueStateText(
                    "Please enter a valid calendar date"
                );
                return;
            }

            oDatePicker.setValueState("None");

            const sDescription = this._getDialogControl("descriptionInput")
                .getValue().trim();

            if (sDescription.length > 250) {
                this._getDialogControl("descriptionInput")
                    .setValueState("Error");

                this._getDialogControl("descriptionInput")
                    .setValueStateText(
                        "Description cannot exceed 250 characters"
                    );
                return;
            }

            this._getDialogControl("descriptionInput")
                .setValueState("None");

            oContext.setProperty("title", sTitle);

            oContext.setProperty(
                "category",
                this._getDialogControl("categoryInput").getSelectedKey()
            );

            oContext.setProperty(
                "priority",
                this._getDialogControl("priorityInput")
                    .getSelectedButton().getText()
            );

            oContext.setProperty(
                "status",
                this._getDialogControl("statusInput").getSelectedKey()
            );

            oContext.setProperty("dueDate", sDueDate);

            oContext.setProperty("description", sDescription);

            oContext.setProperty(
                "favorite",
                this._getDialogControl("favoriteInput").getSelected()
            );

            this._getDialogControl("taskDialog").close();

            const oAppController = this.getOwnerComponent()
                .getRootControl()
                .getController();

            oAppController.updateTaskCounts();

            MessageToast.show("Task updated successfully!");
        },

        onCancelTask: function () {
            this._getDialogControl("taskDialog").close();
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

                            const oContext = this.getView()
                                .getBindingContext("taskModel");

                            const sTaskId = oContext.getProperty("id");

                            const oModel = this.getView()
                                .getModel("taskModel");

                            const aTasks = oModel.getProperty("/tasks");

                            const iIndex = aTasks.findIndex(function (oTask) {
                                return oTask.id === sTaskId;
                            });

                            if (iIndex !== -1) {
                                aTasks.splice(iIndex, 1);

                                oModel.setProperty("/tasks", aTasks);

                                const oAppController = this.getOwnerComponent()
                                    .getRootControl()
                                    .getController();

                                oAppController.updateTaskCounts();

                                MessageToast.show("Task deleted successfully!");

                                this.onNavBack();
                            }
                        }
                    }.bind(this)
                }
            );
        },

        onDescriptionChange: function (oEvent) {

            const sDescription = oEvent.getParameter("value");

            const sFragmentPrefix = this.getView()
                .createId("detailsEditDialog");

            const oSource = oEvent.getSource();

            const oCounter = oSource.getId().startsWith(sFragmentPrefix)
                ? this._getDialogControl("descriptionCounter")
                : this.byId("descriptionCounter");

            oCounter.setText(
                sDescription.length + "/250 characters"
            );
        }

    });
});