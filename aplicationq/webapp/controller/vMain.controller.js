var s = document.createElement("script");
s.type = "text/javascript";
s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/1.5.3/jspdf.debug.js";
s.integrity = "sha384-NaWTHo/8YCBYJ59830LTz/P4aQZK1sS0SneOgAvhsIl3zBu8r9RevNg5lHCHAuQ/";
s.crossorigin = "anonymous";
$("head").append(s);

sap.ui.define([
	"sap/ui/core/mvc/Controller",
	'sap/m/MessageBox',
	'sap/ui/model/Filter',
	'./funciones',
	"sap/ui/core/UIComponent",
	"sap/ui/core/routing/HashChanger"
],
	/**
	 * @param {typeof sap.ui.core.mvc.Controller} Controller
	 */
	function (Controller, MessageBox, Filter, funciones, UIComponent, HashChanger) {
		"use strict";

		return Controller.extend("ns.aplicationq.controller.vMain", {

			ordenIngPes: null,
			pesadaInicialPath: null,
			lavadaPath: null,
			idEscenarioSAP: null,
			idSeccionSAP: "1",
			pathAtrapado: null,
			pathJabas: null,
			conteoGranja: 0,
			tipoPesada: "INICIO",
			tipoLavado: "NOENTRO",
			tipoBusOI: "PESININU",
			sCheckCerrado: "false",
			granjaglob: "",
			comboboxglobal: "",
			contglobalcorral: 0,
			subEscenario: 0,
			valor: null,

			pdfPrueba: function () {
				var doc = new jsPDF({
					orientation: 'p',
					format: 'a6'
				})
				doc.setFont("terminal");
				doc.setFontSize(12);
				var textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('Hola Mundo!') * doc.internal.getFontSize() /
					doc.internal.scaleFactor)) / 2;
				var pageHeight = doc.internal.pageSize.height;
				doc.text(textWidth, 20, "Hola Mundo!");
				doc.output('dataurlnewwindow');
				var blobPDF = new Blob([doc.output('blob')], {
					type: 'application/pdf'
				});
				var blobUrl = URL.createObjectURL(blobPDF);
				$("#pdf_preview").attr('src', blobUrl);

				var reader = new FileReader();
				reader.readAsDataURL(blobPDF);
				reader.onloadend = function () {
					var base64data = reader.result;
					console.log(base64data);
				}
			},
			_data: {
				"date": new Date()
			},
			pruebaLink: function () {
				var objeto = {
					'contenido': '<!DOCTYPE html PUBLIC "-//WAPFORUM//DTD XHTML Mobile 1.0//EN" "http://www.wapforum.org/DTD/xhtml-mobile10.dtd">' +
						'↵<html' +
						'↵    xmlns="http://www.w3.org/1999/xhtml">' +
						'↵    <head>' +
						'↵        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, shrink-to-fit=no">' +
						'↵            <meta http-equiv="pragma" content="no-cache" />' +
						'↵        </head>' +
						'↵        <body style="background-color:#FFFFFF">' +
						'↵    <h1>Unauthorized</h1>' +
						'↵        <HR size="1" noshade="noshade">' +
						'↵            <p>' +
						'↵                <b>type</b> Status report' +
						'↵            </p>' +
						'↵            <p>' +
						'↵                <b>message</b>' +
						'↵                <u>Unauthorized</u>' +
						'↵            </p>' +
						'↵            <p>' +
						'↵                <b>description</b>' +
						'↵                <u>This request requires HTTP authentication.</u>' +
						'↵            </p>' +
						'↵        </body>' +
						'↵    </html>"',
					'estado': 'Alerta'
				};
				this.generarMensajeError2(objeto);
			},
			evtNumberDecimal: function (evt) {
				var valor = evt.getSource();
				var value = valor.getValue();
				var valor2 = value.replace(/[^0-9.]/g, '');
				valor.setValue(valor2);
			},
			evtNumberEntero: function (evt) {
				var valor = evt.getSource();
				var value = valor.getValue();
				var valor2 = value.replace(/[^\d]/g, '');
				valor.setValue(valor2);
			},
			onInit: function () {
				console.log("oninit 1q");

				var texto = "/DEV/sap/bc/zsd_sist_desp/MSG/" + null + "/" + null + "/" + null + "/" +
					null + "/" +
					null + "/" + null + "/" + null;
				var objeto = this.funcionAjax(texto);
				this.getView().addStyleClass("sapUiSizeCompact");
				//this.getRouter().getRoute("Targetinicio_redondos").attachMatched(this._onRouteMatched, this);
				this.getRouter().getRoute("vMain").attachMatched(this._onRouteMatched, this);
			},
			vehiculoselectionChange: function (evt) {
				sap.ui.getCore().byId("idOIComboBoxVehiculo").setBusy(true);
				var model = this.getView().getModel();
				var agregar = false;
				try {
					var transportista = sap.ui.getCore().byId("idOIComboBoxTransportista").getSelectedKey();
					var texto = "/DEV/sap/bc/zsd_sist_desp/ORDINVH/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + transportista + "/" +
						null + "/" +
						null + "/" + null + "/" + null;
					var combobox = sap.ui.getCore().byId("idOIComboBoxVehiculo");
					var objeto = this.funcionAjax(texto);
					if (objeto.estado === "Exito") {
						var lenghtV = objeto.contenido.ITAB.length;
						var llave = {};
						var vector = [];
						for (var i = 0; i < lenghtV; i++) {
							agregar = true;
							if (agregar) {
								llave = {};
								llave.PLACA = objeto.contenido.ITAB[i].PLACA;
								vector.push(llave);
							}
						}
						model.setProperty("/vehiculoDialog", vector);
						combobox.getBinding("items").refresh(true);
						var firstItem = combobox.getItems()[0];
						combobox.setSelectedItem(firstItem, true);
						combobox.setBusy(false);

					} else if (objeto.estado === "Error") {
						combobox.setBusy(false);
						this.generarMensajeErrorToast(objeto);
						model.setProperty("/vehiculoDialog", []);
						combobox.setValue("");
					} else {
						model.setProperty("/vehiculoDialog", []);
						this.generarMensajeErrorToast("Defecto");
						combobox.setValue("");

					}
					if (evt !== null && evt !== undefined && evt !== "") {
						sap.ui.getCore().byId("idOIComboBoxVehiculo").getBinding("items").refresh(true);
						sap.ui.getCore().byId("idOIComboBoxVehiculo").setSelectedKey(evt);

					}
				} catch (err) {
					sap.ui.getCore().byId("idOIComboBoxVehiculo").setBusy(false);
					model.setProperty("/vehiculoDialog", []);
					this.generarMensajeErrorToast("Defecto");
					sap.ui.getCore().byId("idOIComboBoxVehiculo").setValue("");
				}
			},
			vehiculoselectionPropuestoChange: function (evt) {
				try {
					console.log("vehiculoselectionPropuestoChange");
					var vehiculo = sap.ui.getCore().byId("idOIComboBoxVehiculo").getSelectedKey();
					var texto = "/DEV/sap/bc/zsd_sist_desp/ORDINCAP/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + vehiculo + "/" +
						null + "/" +
						null + "/" + null + "/" + null;
					console.log(texto);
					var comboboxCarreta = sap.ui.getCore().byId("idOIComboBoxCarreta");
					var comboboxConductor = sap.ui.getCore().byId("idOIComboBoxConductor");
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						if (objeto.contenido.ITAB[0].CARRETA !== "" && objeto.contenido.ITAB[0].CONDUCTOR !== null && objeto.contenido.ITAB[0].CONDUCTOR !==
							undefined) {
							comboboxCarreta.setSelectedKey(objeto.contenido.ITAB[0].CARRETA);
						}
						if (objeto.contenido.ITAB[0].CONDUCTOR !== "" && objeto.contenido.ITAB[0].CONDUCTOR !== null && objeto.contenido.ITAB[0].CONDUCTOR !==
							undefined) {
							comboboxConductor.setSelectedKey(objeto.contenido.ITAB[0].CONDUCTOR);
						}
					}
				} catch (err) {
					console.log(err);
				}
			},
			carretaselectionChange: function (evt) {
				sap.ui.getCore().byId("idOIComboBoxCarreta").setBusy(true);
				var model = this.getView().getModel();
				var agregar = false;
				try {
					var transportista = sap.ui.getCore().byId("idOIComboBoxTransportista").getSelectedKey();
					var texto = "/DEV/sap/bc/zsd_sist_desp/ORDINCA/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + transportista + "/" +
						null + "/" +
						null + "/" + null + "/" + null;
					var combobox = sap.ui.getCore().byId("idOIComboBoxCarreta");
					var objeto = this.funcionAjax(texto);

					if (objeto.estado === "Exito") {
						var lenghtV = objeto.contenido.ITAB.length;
						var llave = {};
						var vector = [];
						// if(this.idEscenarioSAP === "8"){
						llave = {};
						llave.PLACA = "";
						vector.push(llave);
						// }
						for (var i = 0; i < lenghtV; i++) {
							agregar = true;
							if (agregar) {
								llave = {};
								llave.PLACA = objeto.contenido.ITAB[i].PLACA;
								vector.push(llave);
							}
						}
						model.setProperty("/CarretaDialog", vector);
						combobox.getBinding("items").refresh(true);
						var firstItem = combobox.getItems()[0];
						combobox.setSelectedItem(firstItem, true);
						combobox.setBusy(false);
						this.vehiculoselectionPropuestoChange();
					} else if (objeto.estado === "Error") {
						combobox.setBusy(false);
						this.generarMensajeErrorToast(objeto);
						model.setProperty("/CarretaDialog", []);
						combobox.setValue("");
					} else {
						model.setProperty("/CarretaDialog", []);
						this.generarMensajeErrorToast("Defecto");
						combobox.setValue("");

					}
					if (evt !== null && evt !== undefined && evt !== "") {
						sap.ui.getCore().byId("idOIComboBoxCarreta").getBinding("items").refresh(true);
						sap.ui.getCore().byId("idOIComboBoxCarreta").setSelectedKey(evt);
					}
				} catch (err) {
					sap.ui.getCore().byId("idOIComboBoxCarreta").setBusy(false);
					model.setProperty("/CarretaDialog", []);
					this.generarMensajeErrorToast("Defecto");
					sap.ui.getCore().byId("idOIComboBoxCarreta").setValue("");
				}
			},
			carretaselectionChange2: function (evt) {
				sap.ui.getCore().byId("idOIComboBoxCarreta").setBusy(true);
				var model = this.getView().getModel();
				var agregar = false;
				try {
					var transportista = sap.ui.getCore().byId("idOIComboBoxTransportista").getSelectedKey();
					var texto = "/DEV/sap/bc/zsd_sist_desp/ORDINCA/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + transportista + "/" +
						null + "/" +
						null + "/" + null + "/" + null;
					var combobox = sap.ui.getCore().byId("idOIComboBoxCarreta");
					var objeto = this.funcionAjax(texto);

					if (objeto.estado === "Exito") {
						var lenghtV = objeto.contenido.ITAB.length;
						var llave = {};
						var vector = [];
						// if(this.idEscenarioSAP === "8"){
						llave = {};
						llave.PLACA = "";
						vector.push(llave);
						// }
						for (var i = 0; i < lenghtV; i++) {
							agregar = true;
							if (agregar) {
								llave = {};
								llave.PLACA = objeto.contenido.ITAB[i].PLACA;
								vector.push(llave);
							}
						}
						model.setProperty("/CarretaDialog", vector);
						combobox.getBinding("items").refresh(true);
						var firstItem = combobox.getItems()[0];
						combobox.setSelectedItem(firstItem, true);
						combobox.setBusy(false);
					} else if (objeto.estado === "Error") {
						combobox.setBusy(false);
						this.generarMensajeErrorToast(objeto);
						model.setProperty("/CarretaDialog", []);
						combobox.setValue("");
					} else {
						model.setProperty("/CarretaDialog", []);
						this.generarMensajeErrorToast("Defecto");
						combobox.setValue("");

					}
					if (evt !== null && evt !== undefined && evt !== "") {
						sap.ui.getCore().byId("idOIComboBoxCarreta").getBinding("items").refresh(true);
						sap.ui.getCore().byId("idOIComboBoxCarreta").setSelectedKey(evt);
					}
				} catch (err) {
					sap.ui.getCore().byId("idOIComboBoxCarreta").setBusy(false);
					model.setProperty("/CarretaDialog", []);
					this.generarMensajeErrorToast("Defecto");
					sap.ui.getCore().byId("idOIComboBoxCarreta").setValue("");
				}
			},
			getRouter: function () {
				return sap.ui.core.UIComponent.getRouterFor(this);
			},
			_onRouteMatched: function (oEvent) {
				setTimeout(function () {
					sap.ui.core.BusyIndicator.hide();
				}, 5000);
				sap.ui.core.BusyIndicator.hide();
			},
			logoff: function () {
				console.log("JCL cierra sesion");
				window.location.replace('./logout');
				//sap.m.URLHelper.redirect("logout.html", false);
			},
			ubicacionselectionChange: function (evt) {
				var model = this.getView().getModel();
				var agregar = false;
				try {

					var texto = "/DEV/sap/bc/zsd_sist_desp/PESINIBU/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
						null + "/" + null +
						"/" +
						null;
					var objeto = this.funcionAjax(texto);
					console.log("ubicacionselectionChange");
					console.log(objeto);
					if (objeto.estado === "Exito") {
						var lenghtV = objeto.contenido.ITAB.length;
						var llave = {};
						var vector = [];
						for (var i = 0; i < lenghtV; i++) {
							agregar = true;
							if (agregar) {
								llave = {};
								llave.LIFNR = objeto.contenido.ITAB[i].LIFNR;
								llave.NAME1 = objeto.contenido.ITAB[i].NAME1;
								llave.STCD1 = objeto.contenido.ITAB[i].STCD1;
								vector.push(llave);
							}
						}
						console.log(vector);
						model.setProperty("/listaUbicacion", vector);
					} else if (objeto.estado === "Error") {
						model.setProperty("/listaUbicacion", []);
					} else {
						model.setProperty("/listaUbicacion", []);
					}
				} catch (err) {
					model.setProperty("/listaUbicacion", []);
				}
			},
			unidadesPesFinalSelectionChange: function (evt) {
				console.log("unidadesPesFinalSelectionChange");
				var model = this.getView().getModel();
				var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
				var llaveOrdenPeso;
				llaveOrdenPeso = ordeIngSeleccionado[0].ID;
				var agregar = false;
				try {

					var texto = "/DEV/sap/bc/zsd_sist_desp/CJABPESF/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + llaveOrdenPeso + "/" +
						null + "/" +
						null + "/" + null +
						"/" +
						null;
					console.log(texto);
					var objeto = this.funcionAjax(texto);
					if (objeto.estado === "Exito") {
						try {
							this.getView().byId("idUnidadess").setValue(objeto.contenido.ITAB[0].CANTIDAD_JABAS);
						} catch (err) {
							this.getView().byId("idUnidadess").getValue("");
						}
					} else if (objeto.estado === "Error") {
						this.getView().byId("idUnidadess").getValue("");
					} else {
						this.getView().byId("idUnidadess").getValue("");
					}
				} catch (err) {
					this.getView().byId("idUnidadess").getValue("");
				}
			},
			galpponSelectionChange: function (granja, combo) {
				var model = this.getView().getModel();
				var combobox = this.getView().byId(combo);
				this.granjaglob = granja;
				try {

					var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVGL/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + granja + "/" + null +
						"/" + null + "/" + null +
						"/" +
						null;
					var objeto = this.funcionAjax(texto);
					console.log(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						model.setProperty("/listaGalponAtrapado", objeto.contenido.ITAB);


					} else if (objeto.estado === "Error") {
						model.setProperty("/listaGalponAtrapado", []);
					} else {
						model.setProperty("/listaGalponAtrapado", []);
					}
					combobox.getBinding("items").refresh(true);
					if (combobox.getItems().length !== 0) {

						var firstItem = combobox.getItems()[0];
						combobox.setSelectedItem(firstItem, true);
						if (this.idSeccionSAP === "1") {
							if (this.idEscenarioSAP === "3") {
								this.CorralSelectionChange("idcorralJabas", granja);
							} else {
								var comboboxAtrapado01 = this.getView().byId("idGalponAtrapado");
								var comboboxAtrapado02 = this.getView().byId("idGalponAtrapado2");
								comboboxAtrapado01.getBinding("items").refresh(true);
								comboboxAtrapado02.getBinding("items").refresh(true);
								var firstItem = comboboxAtrapado01.getItems()[0];
								comboboxAtrapado01.setSelectedItem(firstItem, true);
								firstItem = comboboxAtrapado02.getItems()[0];
								comboboxAtrapado02.setSelectedItem(firstItem, true);

								if (combo === "idGalponAtrapado2") {
									this.CorralSelectionChange("idCorralAtrapado2", granja);
								} else if (combo === "idGalponJabas") {
									this.CorralSelectionChange("idcorralJabas", granja);
								} else if (combo === "idGalponJabas01") {
									this.CorralSelectionChange3();
								} else {
									this.CorralSelectionChange("idCorralAtrapado", granja);
								}
							}
						} else if (this.idSeccionSAP === "4") {
							this.CorralSelectionChange("idCorralAtrapadoC", granja);
						} else if (this.idSeccionSAP === "3") {
							var comboboxAtrapado01 = this.getView().byId("idGalponAtrapado");
							var comboboxAtrapado02 = this.getView().byId("idGalponAtrapado2");
							comboboxAtrapado01.getBinding("items").refresh(true);
							comboboxAtrapado02.getBinding("items").refresh(true);
							var firstItem = comboboxAtrapado01.getItems()[0];
							comboboxAtrapado01.setSelectedItem(firstItem, true);
							firstItem = comboboxAtrapado02.getItems()[0];
							comboboxAtrapado02.setSelectedItem(firstItem, true);

							if (combo === "idGalponAtrapado2") {
								this.CorralSelectionChange("idCorralAtrapado2", granja);
							} else if (combo === "idGalponJabas") {
								this.CorralSelectionChange("idcorralJabas", granja);
							} else if (combo === "idGalponJabas01") {
								this.CorralSelectionChange3();
							} else {
								this.CorralSelectionChange("idCorralAtrapado", granja);
							}
						}
						this.comboboxglobal = "idcorralJabas";

					} else {
						sap.m.MessageToast.show("No se hallaron galpones en la granja " + granja + ".");
						combobox.setValue("");
					}
				} catch (err) {
					console.log(err);
					model.setProperty("/listaGalponAtrapado", []);
					sap.m.MessageToast.show("No se hallaron galpones con la granja " + granja + ".");
					combobox.setValue("");
				}
			},
			galpponSelectionChange2: function (granja, combo) {
				var model = this.getView().getModel();
				var combobox = this.getView().byId(combo);
				this.granjaglob = granja;
				try {

					var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVGL/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + granja + "/" + null +
						"/" + null + "/" + null +
						"/" +
						null;
					var objeto = this.funcionAjax(texto);
					console.log(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						model.setProperty("/listaGalponAtrapado", objeto.contenido.ITAB);

					} else if (objeto.estado === "Error") {
						model.setProperty("/listaGalponAtrapado", []);
					} else {
						model.setProperty("/listaGalponAtrapado", []);
					}
					combobox.getBinding("items").refresh(true);
					if (combobox.getItems().length !== 0) {

						var firstItem = combobox.getItems()[0];
						combobox.setSelectedItem(firstItem, true);
						if (this.idSeccionSAP === "1") {
							if (this.idEscenarioSAP === "3") {
								this.CorralSelectionChange("idcorralJabas", granja);
							} else {
								var comboboxAtrapado01 = this.getView().byId("idGalponAtrapado");
								var comboboxAtrapado02 = this.getView().byId("idGalponAtrapado2");
								comboboxAtrapado01.getBinding("items").refresh(true);
								comboboxAtrapado02.getBinding("items").refresh(true);
								var firstItem = comboboxAtrapado01.getItems()[0];
								comboboxAtrapado01.setSelectedItem(firstItem, true);
								firstItem = comboboxAtrapado02.getItems()[0];
								comboboxAtrapado02.setSelectedItem(firstItem, true);

								if (combo === "idGalponAtrapado2") {
									this.CorralSelectionChange("idCorralAtrapado2", granja);
								} else if (combo === "idGalponJabas") {
									this.CorralSelectionChange("idcorralJabas", granja);
								} else if (combo === "idGalponJabas01") {
									this.CorralSelectionChange3();
								} else {
									this.CorralSelectionChange("idCorralAtrapado", granja);
								}
							}
						} else if (this.idSeccionSAP === "4") {
							this.CorralSelectionChange("idCorralAtrapadoC2", granja);
						} else if (this.idSeccionSAP === "3") {
							var comboboxAtrapado01 = this.getView().byId("idGalponAtrapado");
							var comboboxAtrapado02 = this.getView().byId("idGalponAtrapado2");
							comboboxAtrapado01.getBinding("items").refresh(true);
							comboboxAtrapado02.getBinding("items").refresh(true);
							var firstItem = comboboxAtrapado01.getItems()[0];
							comboboxAtrapado01.setSelectedItem(firstItem, true);
							firstItem = comboboxAtrapado02.getItems()[0];
							comboboxAtrapado02.setSelectedItem(firstItem, true);

							if (combo === "idGalponAtrapado2") {
								this.CorralSelectionChange("idCorralAtrapado2", granja);
							} else if (combo === "idGalponJabas") {
								this.CorralSelectionChange("idcorralJabas", granja);
							} else if (combo === "idGalponJabas01") {
								this.CorralSelectionChange3();
							} else {
								this.CorralSelectionChange("idCorralAtrapado", granja);
							}
						}
						this.comboboxglobal = "idcorralJabas";

					} else {
						sap.m.MessageToast.show("No se hallaron galpones en la granja " + granja + ".");
						combobox.setValue("");
					}
				} catch (err) {
					console.log(err);
					model.setProperty("/listaGalponAtrapado", []);
					sap.m.MessageToast.show("No se hallaron galpones con la granja " + granja + ".");
					combobox.setValue("");
				}
			},
			CorralSelectionChange: function (comboboxs, granja) {
				console.log(granja);
				console.log(comboboxs);
				console.log("CorralSelectionChange");
				if (this.idSeccionSAP === "1" || this.idSeccionSAP === "4") {
					if (this.idSeccionSAP !== "4") {
						if (this.contglobalcorral !== 0) {
							var granja = this.granjaglob;
							var comboboxs = "idcorralJabas";
						}
					} else {
						var granja = this.granjaglob;
					}
					var model = this.getView().getModel();
					var combobox = this.getView().byId(comboboxs);
					if (this.idSeccionSAP === "3") {
						var galpon = this.getView().byId("idGalponJabas").getSelectedKey();
					} else if (this.idSeccionSAP === "4") {
						if (comboboxs === "idCorralAtrapadoC") {
							var galpon = this.getView().byId("idGalponAtrapadoC").getSelectedKey();
						} else {
							var galpon = this.getView().byId("idGalponAtrapadoC2").getSelectedKey();
						}
					} else {
						if (this.idEscenarioSAP === "2" || this.idEscenarioSAP === "3") {
							if (this.subEscenario == "3") {
								var galpon = this.getView().byId("idGalponAtrapado").getSelectedKey();
							} else {
								var galpon = this.getView().byId("idGalponJabas").getSelectedKey();
							}
						} else {
							if (comboboxs === "idCorralAtrapado2") {
								var galpon = this.getView().byId("idGalponAtrapado2").getSelectedKey();
								combobox = this.getView().byId("idCorralAtrapado2");
							} else {
								var galpon = this.getView().byId("idGalponAtrapado").getSelectedKey();
								combobox = this.getView().byId("idCorralAtrapado");
							}
							console.log("atrapado");
						}
					}
					console.log(galpon);
					this.contglobalcorral = this.contglobalcorral + 1;
					try {

						var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVCO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + granja + "/" + galpon +
							"/" + null + "/" + null +
							"/" +
							null;
						var objeto = this.funcionAjax(texto);
						console.log(texto);
						console.log(objeto);
						if (objeto.estado === "Exito") {
							model.setProperty("/listaCorralAtrapado", objeto.contenido.ITAB);
						} else if (objeto.estado === "Error") {
							model.setProperty("/listaCorralAtrapado", []);
						} else {
							model.setProperty("/listaCorralAtrapado", []);
						}
						combobox.getBinding("items").refresh(true);
						console.log(combobox.getItems().length);
						if (combobox.getItems().length !== 0) {
							var firstItem = combobox.getItems()[0];

							combobox.setSelectedItem(firstItem, true);
							//this.loteMtcheSelectionChange(combo);

						} else {
							sap.m.MessageToast.show("No se hallaron corrales en el galpon " + galpon + ".");
							combobox.setValue("");
						}
					} catch (err) {
						console.log(err);
						model.setProperty("/listaCorralAtrapado", []);
						sap.m.MessageToast.show("No se hallaron corrales en el galpon " + galpon + ".");
						combobox.setValue("");
					}
				} else if (this.idSeccionSAP === "2") {
					this.loteMtcheSelectionChange();
				}
			},
			CorralSelectionChange2: function () {
				if (this.idSeccionSAP === "1") {
					var granja = this.EditarGranja.FARMNO;
					var model = this.getView().getModel();
					var galpon = this.getView().byId("idGalponAtrapado2").getSelectedKey();
					var combobox = this.getView().byId("idCorralAtrapado2");
					try {

						var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVCO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + granja + "/" + galpon +
							"/" + null + "/" + null +
							"/" +
							null;
						var objeto = this.funcionAjax(texto);
						console.log(texto);
						console.log(objeto);
						if (objeto.estado === "Exito") {
							model.setProperty("/listaCorralAtrapado", objeto.contenido.ITAB);
						} else if (objeto.estado === "Error") {
							model.setProperty("/listaCorralAtrapado", []);
						} else {
							model.setProperty("/listaCorralAtrapado", []);
						}
						combobox.getBinding("items").refresh(true);
						console.log(combobox.getItems().length);
						if (combobox.getItems().length !== 0) {
							var firstItem = combobox.getItems()[0];

							combobox.setSelectedItem(firstItem, true);
							//this.loteMtcheSelectionChange(combo);

						} else {
							sap.m.MessageToast.show("No se hallaron corrales en el galpon " + galpon + ".");
							combobox.setValue("");
						}
					} catch (err) {
						model.setProperty("/listaCorralAtrapado", []);
						sap.m.MessageToast.show("No se hallaron corrales en el galpon " + galpon + ".");
						combobox.setValue("");
					}
				} else if (this.idSeccionSAP === "2") {
					this.loteMtcheSelectionChange2();
				}
			},
			CorralSelectionChange3: function () {
				if (this.idSeccionSAP === "1") {
					var granja = this.EditarGranja.FARMNO;
					var model = this.getView().getModel();
					var galpon = this.getView().byId("idGalponJabas01").getSelectedKey();
					var combobox = this.getView().byId("idcorralJabas01");
					try {

						var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVCO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + granja + "/" + galpon +
							"/" + null + "/" + null +
							"/" +
							null;
						var objeto = this.funcionAjax(texto);
						console.log(texto);
						console.log(objeto);
						if (objeto.estado === "Exito") {
							model.setProperty("/listaCorralAtrapado", objeto.contenido.ITAB);
						} else if (objeto.estado === "Error") {
							model.setProperty("/listaCorralAtrapado", []);
						} else {
							model.setProperty("/listaCorralAtrapado", []);
						}
						combobox.getBinding("items").refresh(true);
						console.log(combobox.getItems().length);
						if (combobox.getItems().length !== 0) {
							var firstItem = combobox.getItems()[0];

							combobox.setSelectedItem(firstItem, true);
							//this.loteMtcheSelectionChange(combo);

						} else {
							sap.m.MessageToast.show("No se hallaron corrales en el galpón " + galpon + ".");
							combobox.setValue("");
						}
					} catch (err) {
						model.setProperty("/listaCorralAtrapado", []);
						sap.m.MessageToast.show("No se hallaron corrales en el galpón " + galpon + ".");
						combobox.setValue("");
					}
				}
			},
			proveedorSelectionChange: function () {
				var model = this.getView().getModel();
				var combobox = this.getView().byId("idProveedorJaba");
				var combobox2 = this.getView().byId("idProveedorJaba2");
				var combobox5 = this.getView().byId("idProveedorJaba222");
				var combobox3 = this.getView().byId("idProveedorJaba22");
				var combobox4 = this.getView().byId("idProveedorJaba01");
				var combobox6 = this.getView().byId("idProveedorJaba2222");
				try {

					var texto = "/DEV/sap/bc/zsd_sist_desp/PESJAPROV/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null +
						"/" + null + "/" + null +
						"/" +
						null;
					var objeto = this.funcionAjax(texto);
					console.log(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						model.setProperty("/listaProveedorCap", objeto.contenido.ITAB);
					} else if (objeto.estado === "Error") {
						model.setProperty("/listaProveedorCap", []);
					} else {
						model.setProperty("/listaProveedorCap", []);
					}
					combobox.getBinding("items").refresh(true);
					combobox2.getBinding("items").refresh(true);
					combobox3.getBinding("items").refresh(true);
					combobox4.getBinding("items").refresh(true);
					combobox5.getBinding("items").refresh(true);
					combobox6.getBinding("items").refresh(true);
					if (combobox.getItems().length !== 0) {
						var firstItem = combobox.getItems()[0];
						combobox.setSelectedItem(firstItem, true);
						firstItem = combobox2.getItems()[0];
						combobox2.setSelectedItem(firstItem, true);
						firstItem = combobox3.getItems()[0];
						combobox3.setSelectedItem(firstItem, true);
						firstItem = combobox4.getItems()[0];
						combobox4.setSelectedItem(firstItem, true);
						firstItem = combobox5.getItems()[0];
						combobox5.setSelectedItem(firstItem, true);
						firstItem = combobox6.getItems()[0];
						combobox6.setSelectedItem(firstItem, true);
					} else {
						combobox.setValue("");
						combobox2.setValue("");
						combobox3.setValue("");
						combobox4.setValue("");
						combobox5.setValue("");
						combobox6.setValue("");
					}
				} catch (err) {
					model.setProperty("/listaProveedorCap", []);
					combobox.setValue("");
					combobox2.setValue("");
					combobox3.setValue("");
					combobox5.setValue("");
					combobox6.setValue("");
				}
			},
			productoSelectionChange: function (evt) {
				var model = this.getView().getModel();
				try {

					var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVPR/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
						null + "/" + null +
						"/" +
						null;
					console.log(texto);
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						model.setProperty("/listaProductoAtrapado", objeto.contenido.ITAB);
						if (this.idSeccionSAP === "4") {
							var combo2 = this.getView().byId("idProductoAtrapadoC");
							combo2.getBinding("items").refresh(true);
							var firstItem = combo2.getItems()[0];
							combo2.setSelectedItem(firstItem, true);
							combo2 = this.getView().byId("idProductoAtrapadoC2");
							combo2.getBinding("items").refresh(true);
							firstItem = combo2.getItems()[0];
							combo2.setSelectedItem(firstItem, true);
							this.selectProductoAtrapadoC();
							this.selectProductoAtrapadoC2();
						}

					} else if (objeto.estado === "Error") {
						model.setProperty("/listaProductoAtrapado", []);
					} else {
						model.setProperty("/listaProductoAtrapado", []);
					}
				} catch (err) {
					console.log(err);
					model.setProperty("/listaProductoAtrapado", []);
				}
			},
			selectProductoAtrapado: function () {
				var item = this.getView().byId("idProductoAtrapado").getSelectedItem();
				if (this.idSeccionSAP === "2") {
					if (item !== null && item !== undefined && item !== "") {
						var tipo = item.getBindingContext().getObject().TIPO;
						if (tipo === "R") {
							this.getView().byId("idGalponAtrapado").setEnabled(false);
							this.getView().byId("idComboLoteMtech").setEnabled(false);
						} else {
							this.getView().byId("idGalponAtrapado").setEnabled(true);
							this.getView().byId("idComboLoteMtech").setEnabled(true);
						}
					} else {
						this.getView().byId("idGalponAtrapado").setEnabled(false);
						this.getView().byId("idComboLoteMtech").setEnabled(false);
					}
				} else {
					this.getView().byId("idGalponAtrapado").setEnabled(true);
					this.getView().byId("idComboLoteMtech").setEnabled(true);
				}
			},
			selectProductoAtrapadoC: function () {
				var item = this.getView().byId("idProductoAtrapadoC").getSelectedItem();
				if (this.idSeccionSAP === "4") {
					if (item !== null && item !== undefined && item !== "") {
						var objeto = item.getBindingContext().getObject();
						if (objeto.TIPO === "E") {
							this.getView().byId("idVisibleCorralCaptura01").setVisible(false);
							this.getView().byId("idVisibleCorralCaptura02").setVisible(false);
							this.getView().byId("idCorralLabelAtrapadoC").setVisible(true);
							this.getView().byId("idCorralAtrapadoC").setVisible(true);
							sap.m.MessageToast.show("Producto ENGORDE: Corral habilitado.");
						} else {
							this.getView().byId("idVisibleCorralCaptura01").setVisible(true);
							this.getView().byId("idVisibleCorralCaptura02").setVisible(true);
							this.getView().byId("idCorralLabelAtrapadoC").setVisible(false);
							this.getView().byId("idCorralAtrapadoC").setVisible(false);
							sap.m.MessageToast.show("Producto REPRODUCTOR: Corral deshabilitado.");
						}
					} else {
						this.getView().byId("idVisibleCorralCaptura01").setVisible(false);
						this.getView().byId("idVisibleCorralCaptura02").setVisible(false);
						this.getView().byId("idCorralLabelAtrapadoC").setVisible(true);
						this.getView().byId("idCorralAtrapadoC").setVisible(true);
						sap.m.MessageToast.show("Se requiere seleccionar un producto.");
					}
				}
			},
			selectProductoAtrapadoC2: function () {
				console.log("selectProductoAtrapado 222");
				var item = this.getView().byId("idProductoAtrapadoC2").getSelectedItem();
				if (this.idSeccionSAP === "4") {
					if (item !== null && item !== undefined && item !== "") {
						var objeto = item.getBindingContext().getObject();
						if (objeto.TIPO === "E") {

							this.getView().byId("idVisibleCorralCaptura01C").setVisible(false);
							this.getView().byId("idVisibleCorralCaptura02C").setVisible(false);
							this.getView().byId("idCorralLabelAtrapadoC2").setVisible(true);
							this.getView().byId("idCorralAtrapadoC2").setVisible(true);
							sap.m.MessageToast.show("Producto ENGORDE: Corral habilitado.");
						} else {
							this.getView().byId("idVisibleCorralCaptura01C").setVisible(true);
							this.getView().byId("idVisibleCorralCaptura02C").setVisible(true);
							this.getView().byId("idCorralLabelAtrapadoC2").setVisible(false);
							this.getView().byId("idCorralAtrapadoC2").setVisible(false);
							sap.m.MessageToast.show("Producto REPRODUCTOR: Corral deshabilitado.");
						}
					} else {
						this.getView().byId("idVisibleCorralCaptura01C").setVisible(false);
						this.getView().byId("idVisibleCorralCaptura02C").setVisible(false);
						this.getView().byId("idCorralLabelAtrapadoC2").setVisible(true);
						this.getView().byId("idCorralAtrapadoC2").setVisible(true);
						sap.m.MessageToast.show("Se requiere seleccionar un producto.");
					}
				}
			},
			selectProductoAtrapado2: function () {
				console.log("selectProductoAtrapado2");
				var item = this.getView().byId("idProductoAtrapado2").getSelectedItem();
				if (this.idSeccionSAP === "2") {
					if (item !== null && item !== undefined && item !== "") {
						var tipo = item.getBindingContext().getObject().TIPO;
						console.log(tipo);
						if (tipo === "R") {
							this.getView().byId("idGalponAtrapado2").setEnabled(false);
							this.getView().byId("idComboLoteMtech2").setEnabled(false);
						} else {
							this.getView().byId("idGalponAtrapado2").setEnabled(true);
							this.getView().byId("idComboLoteMtech2").setEnabled(true);
						}
					} else {
						this.getView().byId("idGalponAtrapado2").setEnabled(false);
						this.getView().byId("idComboLoteMtech2").setEnabled(false);
					}
				} else {
					this.getView().byId("idGalponAtrapado2").setEnabled(true);
					this.getView().byId("idComboLoteMtech2").setEnabled(true);
				}
			},
			granjaSelectionChange: function (evt) {
				var model = this.getView().getModel();
				var combo = this.getView().byId("idComboGranjaJaba01");
				var combo2 = this.getView().byId("idComboGranjaCap");
				var combo3 = this.getView().byId("idComboGranjaCap2");
				try {

					var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVGR/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
						null + "/" + null +
						"/" +
						null;
					var objeto = this.funcionAjax(texto);
					console.log("GRANJAAAAAAAAAAAAAAA");
					console.log(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						model.setProperty("/listaGranja", objeto.contenido.ITAB);
						combo.getBinding("items").refresh(true);
						var firstItem = combo.getItems()[0];
						combo.setSelectedItem(firstItem, true);
						combo2.getBinding("items").refresh(true);
						firstItem = combo2.getItems()[0];
						combo2.setSelectedItem(firstItem, true);
						combo3.getBinding("items").refresh(true);
						firstItem = combo3.getItems()[0];
						combo3.setSelectedItem(firstItem, true);
					} else if (objeto.estado === "Error") {
						combo.setValue("");
						combo2.setValue("");
						combo3.setValue("");
						model.setProperty("/listaGranja", []);
					} else {
						combo.setValue("");
						combo2.setValue("");
						combo3.setValue("");
						model.setProperty("/listaGranja", []);
					}
				} catch (err) {
					combo.setValue("");
					combo2.setValue("");
					combo3.setValue("");
					model.setProperty("/listaGranja", []);
				}
			},
			// loteMtcheSelectionChange: function (combo) {
			// 	var model = this.getView().getModel();

			// 	// var combobox = this.getView().byId("idLoteMtechAtrapado");
			// 	var combobox2 = this.getView().byId("idLoteMtechJaba");
			// 	var comboboxKey = this.getView().byId(combo).getSelectedItem().getKey();
			// 	if (combo === "idGalponAtrapado") {
			// 		var orgAtrapadoGranja = model.getProperty("/orgAtrapadoGranja");
			// 		var objeto = this.getView().byId("idTablaAtrapadoGranja").getSelectedIndices()[0];
			// 	} else {
			// 		var orgAtrapadoGranja = model.getProperty("/orgJabasGranja");
			// 		var objeto = this.getView().byId("idTablaJabaGranja").getSelectedIndices()[0];
			// 	}
			// 	console.log(objeto);
			// 	objeto = orgAtrapadoGranja[objeto];
			// 	console.log(objeto);
			// 	try {

			// 		var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVLO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + objeto.FARMNO + "/" + comboboxKey + "/" + null + "/" +
			// 			null +
			// 			"/" +
			// 			null;
			// 		console.log(texto);
			// 		var objeto = this.funcionAjax(texto);
			// 		console.log("loteMtche");
			// 		console.log(objeto);
			// 		if (objeto.estado === "Exito") {
			// 			model.setProperty("/listaLoteMtche", objeto.contenido.ITAB);
			// 		} else if (objeto.estado === "Error") {
			// 			model.setProperty("/listaLoteMtche", []);
			// 		} else {
			// 			model.setProperty("/listaLoteMtche", []);
			// 		}
			// 		combobox.getBinding("items").refresh(true);
			// 		// combobox2.getBinding("items").refresh(true);
			// 		if (combobox.getItems().length !== 0) {
			// 			var firstItem = combobox.getItems()[0];
			// 			combobox.setSelectedItem(firstItem, true);
			// 			firstItem = combobox2.getItems()[0];
			// 			// combobox2.setSelectedItem(firstItem, true);
			// 		} else {
			// 			sap.m.MessageToast.show("No se hallaron lotes con el galpón " + comboboxKey + ".");
			// 			combobox.setValue("");
			// 			// combobox2.setValue("");
			// 		}
			// 	} catch (err) {
			// 		console.log(err);
			// 		model.setProperty("/listaLoteMtche", []);
			// 		combobox.setValue("");
			// 		// combobox2.setValue("");
			// 		sap.m.MessageToast.show("No se hallaron lotes .");
			// 	}
			// },
			loteMtcheSelectionChange: function (evt) {
				var model = this.getView().getModel();
				var seleccionadoGranja = model.getProperty("/ordeIngSeleccionadoGranja/0");
				console.log(seleccionadoGranja);
				var comboGalpon = this.getView().byId("idGalponAtrapado").getSelectedItem();
				if (comboGalpon !== null && comboGalpon !== undefined) {
					comboGalpon = this.getView().byId("idGalponAtrapado").getSelectedItem().getKey();
					var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVLO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + seleccionadoGranja.GRANJA + "/" + comboGalpon + "/" + null + "/" +
						null +
						"/" +
						null;
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						if (objeto.contenido.ITAB.length !== 0) {
							model.setProperty("/listaLoteMtche", objeto.contenido.ITAB);
							var item = this.getView().byId("idComboLoteMtech").getItems()[0];
							this.getView().byId("idComboLoteMtech").setSelectedItem(item, true);
						}
					} else if (objeto.estado === "Error") {
						this.generarMensajeError2(objeto);
						model.setProperty("/listaLoteMtche", []);
					} else {
						sap.m.MessageToast.show("No se hallaron lotes.");
						model.setProperty("/listaLoteMtche", []);
					}
				}
			},
			loteMtcheSelectionChange2: function (evt) {
				var model = this.getView().getModel();
				var seleccionadoGranja = model.getProperty("/ordeIngSeleccionadoGranja/0");
				console.log(seleccionadoGranja);
				var comboGalpon = this.getView().byId("idGalponAtrapado2").getSelectedItem();
				if (comboGalpon !== null && comboGalpon !== undefined) {
					comboGalpon = this.getView().byId("idGalponAtrapado2").getSelectedItem().getKey();
					var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVLO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + seleccionadoGranja.GRANJA + "/" + comboGalpon + "/" + null + "/" +
						null +
						"/" +
						null;
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						if (objeto.contenido.ITAB.length !== 0) {
							model.setProperty("/listaLoteMtche", objeto.contenido.ITAB);
							var item = this.getView().byId("idComboLoteMtech2").getItems()[0];
							this.getView().byId("idComboLoteMtech2").setSelectedItem(item, true);
						}
					} else if (objeto.estado === "Error") {
						this.generarMensajeError2(objeto);
						model.setProperty("/listaLoteMtche", []);
					} else {
						sap.m.MessageToast.show("No se hallaron lotes.");
						model.setProperty("/listaLoteMtche", []);
					}
				}
			},
			destinoSelectionChange: function (evt) {
				var model = this.getView().getModel();
				var combo2 = this.getView().byId("idComboDestinoCap");
				var combo3 = this.getView().byId("idComboDestinoCap2");
				try {
					var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVDE/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
						null + "/" + null +
						"/" + null;
					console.log("DESTINOOOOOOOO");
					console.log(texto);
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						model.setProperty("/listaDestino", objeto.contenido.ITAB);
						combo2.getBinding("items").refresh(true);
						var firstItem = combo2.getItems()[0];
						combo2.setSelectedItem(firstItem, true);
						combo3.getBinding("items").refresh(true);
						var firstItem = combo3.getItems()[0];
						combo3.setSelectedItem(firstItem, true);
					} else if (objeto.estado === "Error") {
						combo2.setValue("");
						combo3.setValue("");
						model.setProperty("/listaDestino", []);
					} else {
						combo2.setValue("");
						combo3.setValue("");
						model.setProperty("/listaDestino", []);
					}
				} catch (err) {
					combo2.setValue("");
					combo3.setValue("");
					model.setProperty("/listaDestino", []);
				}
			},
			ubicacioCreacionnselectionChange: function (evt) {
				var model = this.getView().getModel();
				console.log("UBICACIONNNNNNNNN ");
				console.log("ubicacioCreacionnselectionChange");
				console.log(this.tipoPesada);
				try {
					var ID;
					if (this.tipoPesada === "INICIO") {
						ID = "PESINUB";
					} else {
						ID = "PESFIUB";
					}
					if (this.tipoLavado === "ENTRO") {
						ID = "LAVUB";
						this.tipoLavado = "NOENTRO";
					} else {
						ID = "PESFIUB";
					}
					if (this.tipoPesada === "INICIOPESADA") {
						ID = "PESINPUB";
					}
					var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null +
						"/" + null + "/" + null +
						"/" +
						null;
					console.log(texto);
					console.log(this.idSeccionSAP, this.idEscenarioSAP);
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (ID !== "LAVUB") {
						console.log("NO LAVUB");
						if (objeto.estado === "Exito") {

							model.setProperty("/listaUbicacionCreacion3", objeto.contenido.ITAB);
							model.setProperty("/listaUbicacionCreacion", objeto.contenido.ITAB[0].UBICACION);
							model.setProperty("/listaUbicacionCreacion2", objeto.contenido.ITAB[0].INCIDENCIAS);
							var idComboUbicacion5 = this.getView().byId("idComboUbicacion5");
							idComboUbicacion5.getBinding("items").refresh(true);
							var firstItem = idComboUbicacion5.getItems()[0];
							idComboUbicacion5.setSelectedItem(firstItem, true);

							var idComboUbicacion6 = this.getView().byId("idComboUbicacion6");
							idComboUbicacion6.getBinding("items").refresh(true);
							var firstItem = idComboUbicacion6.getItems()[0];
							idComboUbicacion6.setSelectedItem(firstItem, true);

							var idComboUbicacion5Edit = this.getView().byId("idComboUbicacion5Edit");
							idComboUbicacion5Edit.getBinding("items").refresh(true);
							var firstItem = idComboUbicacion5Edit.getItems()[0];
							idComboUbicacion5Edit.setSelectedItem(firstItem, true);
							var idComboUbicacion6Edit = this.getView().byId("idComboUbicacion6Edit");
							idComboUbicacion6Edit.getBinding("items").refresh(true);
							var firstItem = idComboUbicacion6Edit.getItems()[0];
							idComboUbicacion6Edit.setSelectedItem(firstItem, true);
							if (this.tipoPesada === "FINAL") {
								var idIncidencia = this.getView().byId("idIncidencia");
								idIncidencia.getBinding("items").refresh(true);
								var firstItem = idIncidencia.getItems()[0];
								idIncidencia.setSelectedItem(firstItem, true);
							}

						} else if (objeto.estado === "Error") {
							this.getView().byId("idIncidencia").setValue("");
							this.getView().byId("idComboUbicacion5").setValue("");
							this.getView().byId("idComboUbicacion6").setValue("");
							model.setProperty("/listaUbicacionCreacion3", []);
							model.setProperty("/listaUbicacionCreacion", []);
							model.setProperty("/listaUbicacionCreacion2", []);
						} else {
							this.getView().byId("idIncidencia").setValue("");
							this.getView().byId("idComboUbicacion5").setValue("");
							this.getView().byId("idComboUbicacion6").setValue("");
							model.setProperty("/listaUbicacionCreacion3", []);
							model.setProperty("/listaUbicacionCreacion", []);
							model.setProperty("/listaUbicacionCreacion2", []);
						}
					} else {
						console.log("LAVUB");
						console.log(objeto.contenido.ITAB);

						model.setProperty("/listaUbicacionCreacion", objeto.contenido.ITAB);
						var idComboUbicacion = this.getView().byId("idComboUbicacion");
						idComboUbicacion.getBinding("items").refresh(true);
						var firstItem = idComboUbicacion.getItems()[0];
						idComboUbicacion.setSelectedItem(firstItem, true);
					}
				} catch (err) {
					this.getView().byId("idIncidencia").setValue("");
					model.setProperty("/listaUbicacionCreacion3", []);
					model.setProperty("/listaUbicacionCreacion", []);
					model.setProperty("/listaUbicacionCreacion2", []);
				}
			},
			// conductorselectionChange: function (evt) {
			// 	var model = this.getView().getModel();
			// 	var agregar = false;
			// 	var oThis = this;
			// 	try {

			// 		var texto = "/DEV/sap/bc/zsd_sist_desp/ORDINCO/" + null + "/" + null + "/" + null + "/" + null + "/" + null + "/" + null +
			// 			"/" +
			// 			null;
			// 		var objeto = this.funcionAjax(texto);
			// 		if (objeto.estado === "Exito") {
			// 			var lenghtV = objeto.contenido.ITAB.length;
			// 			var llave = {};
			// 			var vector = [];
			// 			for (var i = 0; i < lenghtV; i++) {
			// 				agregar = true;
			// 				if (agregar) {
			// 					llave = {};
			// 					llave.LIFNR = objeto.contenido.ITAB[i].LIFNR;
			// 					llave.NAME1 = objeto.contenido.ITAB[i].NAME1;
			// 					llave.STCD1 = objeto.contenido.ITAB[i].STCD1;
			// 					vector.push(llave);
			// 				}
			// 			}
			// 			console.log(vector);
			// 			model.setProperty("/ConductoresDialog", vector);
			// 		} else if (objeto.estado === "Error") {
			// 			model.setProperty("/ConductoresDialog", []);
			// 		} else {
			// 			model.setProperty("/ConductoresDialog", []);
			// 		}
			// 	} catch (err) {
			// 		model.setProperty("/ConductoresDialog", []);
			// 	}
			// },
			transportistaChange: function (evt) {
				var model = this.getView().getModel();
				var etapa = this.getView().byId("combobox2").getSelectedKey();
				if (etapa === "" || etapa === null || etapa === undefined) {
					sap.m.MessageToast.show("Se requiere seleccionar un transportista ya definido.");
					this.getView().byId("combobox2").setValueState("Error");
					//model.setProperty("/LoteNotRep", []);
					//this.getView().byId("idLinea").setValue("");
					//this.getView().byId("idFechaC").setValue("");
					//this.getView().byId("idEdad").setValue("");
					//this.getView().byId("combobox2").setValue("");
				} else {
					this.vehiculoselectionChange();
					this.getView().byId("combobox2").setValueState("None");
				}
			},

			// ----- CODIGO ORDENCREA -----

			ordencreaClienteChange: function () {
				var model = this.getView().getModel();
				var texto = "/DEV/sap/bc/zsd_sist_desp/PESACCL/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
					null + "/" +
					null + "/" + null;
				try {
					console.log(texto);
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						console.log(objeto.contenido.ITAB);
						try {
							model.setProperty("/ClientePesac", objeto.contenido.ITAB);
						} catch (err) {
							console.log(err);
							model.setProperty("/ClientePesac", []);
						}
					} else if (objeto.estado === "Error") {
						model.setProperty("/ClientePesac", []);
					} else {
						model.setProperty("/ClientePesac", []);
					}
				} catch (err) {
					model.setProperty("/ClientePesac", []);
				}
			},
			obtenerProAlmAlm: function (accion) {
				var model = this.getView().getModel();
				var texto = "/DEV/sap/bc/zsd_sist_desp/PESINSPR/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
					null + "/" +
					null + "/" + null;
				if (accion === "CREAR") {
					var select = this.getView().byId("idComboAlmAlm");
				} else {
					var select = this.getView().byId("idComboAlmAlmEdit");
				}
				var firstItem;
				try {
					console.log("PESINSPR");
					console.log(texto);
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						console.log(objeto.contenido.ITAB);
						try {
							model.setProperty("/listaProAlmAlm", objeto.contenido.ITAB);
							select.getBinding("items").refresh(true);
							firstItem = select.getItems()[0];
							select.setSelectedItem(firstItem, true);
						} catch (err) {
							console.log(err);
							model.setProperty("/listaProAlmAlm", []);
						}
					} else if (objeto.estado === "Error") {
						model.setProperty("/listaProAlmAlm", []);
						select.setValue("");
					} else {
						model.setProperty("/listaProAlmAlm", []);
						select.setValue("");
					}
					select.getBinding("items").refresh(true);
				} catch (err) {
					model.setProperty("/listaProAlmAlm", []);
					select.setValue("");
					select.getBinding("items").refresh(true);
				}
			},

			onSelectCheckBoxMerExt2: function (evt) { //MM-20250717-0053-MEJORA

				var sEstadoCheck = evt.getSource().getSelected();
				console.log(sEstadoCheck);

				this.getView().byId("idCbxDocRel2").setSelectedKey("91");
				this.getView().byId("idLblDocRelacionado2").setText("N° MC");
				this.getView().byId("idLblTipLoc2").setText("Cód. de Puerto");
				if (sEstadoCheck) {
					this.getView().byId("idBloque22").setVisible(true); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque32").setVisible(true); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque42").setVisible(true); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque52").setVisible(true); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque62").setVisible(true); //MM-20250717-0053-MEJORA
				} else {
					this.getView().byId("idBloque22").setVisible(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque32").setVisible(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque42").setVisible(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque52").setVisible(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque62").setVisible(false); //MM-20250717-0053-MEJORA
				}

				this.getView().byId("idChkIndVsc2").setSelected(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idCbxDocRel2").setSelectedKey("91"); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptDocRelacionado2").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptNumTransporte2").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptNumItem2").getValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptContenedor2").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptPrecinto2").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idCbxCodPrt2").setSelectedKey("0"); //MM-20250717-0053-MEJORA
				this.getView().byId("idCbxCodArt2").setSelectedKey("0"); //MM-20250717-0053-MEJORA
				this.getView().byId("idCbxCodArt2").setVisible(false); //MM-20250717-0053-MEJORA
			},

			onSelectCheckBoxIndVsc2: function (evt) { //MM-20250717-0053-MEJORA

				var sEstadoCheck = evt.getSource().getSelected();
				console.log(sEstadoCheck);

				if (sEstadoCheck) {
					this.getView().byId("idIptContenedor2").setEnabled(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idIptPrecinto2").setEnabled(false); //MM-20250717-0053-MEJORA
				} else {
					this.getView().byId("idIptContenedor2").setEnabled(true);  //MM-20250717-0053-MEJORA
					this.getView().byId("idIptPrecinto2").setEnabled(true);  //MM-20250717-0053-MEJORA
				}

				this.getView().byId("idIptContenedor2").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptPrecinto2").setValue(""); //MM-20250717-0053-MEJORA
			},

			onChangeDocRel2: function (evt) { //MM-20250717-0053-MEJORA

				var sEstadoCheck = evt.getSource().getSelectedItem()?.getKey()
				console.log(sEstadoCheck);

				this.getView().byId("idIptDocRelacionado2").setValue("");
				if (sEstadoCheck === "91") {
					this.getView().byId("idLblDocRelacionado2").setText("N° MC");
				} else if (sEstadoCheck === "50") {
					this.getView().byId("idLblDocRelacionado2").setText("N° DAM");
				} else if (sEstadoCheck === "52") {
					this.getView().byId("idLblDocRelacionado2").setText("N° DS");
				}
			},

			onChangeTipLoc2: function (evt) { //MM-20250717-0053-MEJORA

				var sEstadoCheck = evt.getSource().getSelectedItem()?.getKey()
				console.log(sEstadoCheck);

				this.getView().byId("idLblTipLoc2").setText("");
				if (sEstadoCheck === "1") {
					this.getView().byId("idLblTipLoc2").setText("Cód. de Puerto");
					this.getView().byId("idCbxCodPrt2").setVisible(true);
					this.getView().byId("idCbxCodArt2").setVisible(false);
				} else if (sEstadoCheck === "2") {
					this.getView().byId("idLblTipLoc2").setText("Cód. de Aeropuerto");
					this.getView().byId("idCbxCodPrt2").setVisible(false);
					this.getView().byId("idCbxCodArt2").setVisible(true);
				}
				this.getView().byId("idCbxCodPrt2").setSelectedKey("0");
				this.getView().byId("idCbxCodArt2").setSelectedKey("0");
			},

			onLiveChangeDocRelacionado2: function (evt) { //MM-20250717-0053-MEJORA

				var sTexto = evt.getSource().getValue().trim().toUpperCase();
				var sComboBox = this.getView().byId("idCbxDocRel2").getSelectedItem()?.getKey();
				console.log(sTexto);

				let o_regex = /^01-\d{3}-\d{1}-\d{4}-[1-9]\d{0,5}$/;
				if (sComboBox === "91") {
					o_regex = /^01-\d{3}-\d{1}-\d{4}-[1-9]\d{0,5}$/;
				} else if (sComboBox === "50") {
					o_regex = /^\d{3}-\d{4}-\d{2}-[1-9]\d{0,5}$/;
				} else if (sComboBox === "52") {
					o_regex = /^\d{3}-\d{4}-10-[1-9]\d{0,5}$/;
				}

				this.gDocRelacionado2 = 0;
				if (sTexto !== undefined && sTexto !== null && sTexto !== "") {
					if (o_regex.test(sTexto)) {
						evt.getSource().setValueState("None");
						evt.getSource().setValueStateText(null);
					} else {
						evt.getSource().setValueState("Error");
						evt.getSource().setValueStateText("Formato inválido.");
						this.gDocRelacionado2 = 1;
					}
				} else {
					evt.getSource().setValueState("None");
					evt.getSource().setValueStateText(null);
				}

				evt.getSource().setValue(sTexto);
			},

			onLiveChangeNumTransporte2: function (evt) { //MM-20250717-0053-MEJORA

				var sTexto = evt.getSource().getValue().trim().toUpperCase();
				var sComboBox = this.getView().byId("idCbxDocRel2").getSelectedItem()?.getKey();
				console.log(sTexto);

				let o_regex = /^[A-Z0-9\/\\-]{1,25}$/;

				this.gNumTransporte2 = 0;
				if (sTexto !== undefined && sTexto !== null && sTexto !== "") {
					if (o_regex.test(sTexto)) {
						evt.getSource().setValueState("None");
						evt.getSource().setValueStateText(null);
					} else {
						evt.getSource().setValueState("Error");
						evt.getSource().setValueStateText("Formato inválido.");
						this.gNumTransporte2 = 1;
					}
				} else {
					evt.getSource().setValueState("None");
					evt.getSource().setValueStateText(null);
				}

				evt.getSource().setValue(sTexto);
			},

			/* onLiveChangeNumItem2: function (evt) { //MM-20250717-0053-MEJORA

				var sTexto = evt.getSource().getValue().trim().toUpperCase();
				var sComboBox = this.getView().byId("idCbxDocRel2").getSelectedItem()?.getKey();
				console.log(sTexto);

				let o_regex = "";
				if (sComboBox === "91") {
					o_regex = /^[A-Z]{3}-\d{8}$/;
				} else if (sComboBox === "50") {
					o_regex = /^[A-Z]{3}-\d{8}$/;
				} else if (sComboBox === "52") {
					o_regex = /^[A-Z]{3}-\d{8}$/;
				}

				this.gNumItem2 = 0;
				if (sTexto !== undefined && sTexto !== null && sTexto !== "") {
					if (o_regex.test(sTexto)) {
						evt.getSource().setValueState("None");
						evt.getSource().setValueStateText(null);
					} else {
						evt.getSource().setValueState("Error");
						evt.getSource().setValueStateText("Formato inválido. Debe ser 3 letras + guión + 8 números");
						this.gNumItem2 = 1;
					}
				} else {
					evt.getSource().setValueState("None");
					evt.getSource().setValueStateText(null);
				}

				evt.getSource().setValue(sTexto);
			}, */

			onLiveChangeContenedor2: function (evt) { //MM-20250717-0053-MEJORA

				var sTexto = evt.getSource().getValue().trim().toUpperCase();
				console.log(sTexto);

				const o_regex = /^[A-Z0-9\/-]{1,17}$/;

				this.gContenedor2 = 0;
				if (sTexto !== undefined && sTexto !== null && sTexto !== "") {
					if (o_regex.test(sTexto)) {
						evt.getSource().setValueState("None");
						evt.getSource().setValueStateText(null);
					} else {
						evt.getSource().setValueState("Error");
						evt.getSource().setValueStateText("Formato inválido.");
						this.gContenedor2 = 1;
					}
				} else {
					evt.getSource().setValueState("None");
					evt.getSource().setValueStateText(null);
				}

				evt.getSource().setValue(sTexto);
			},

			onLiveChangePrecinto2: function (evt) { //MM-20250717-0053-MEJORA

				var sTexto = evt.getSource().getValue().trim().toUpperCase();
				console.log(sTexto);

				const o_regex = /^(?!^0+(,0+)*$)[A-Z0-9]+(,[A-Z0-9]+)*$/;

				this.gPrecinto2 = 0;
				if (sTexto !== undefined && sTexto !== null && sTexto !== "") {
					if (o_regex.test(sTexto) && sTexto.length <= 100) {
						evt.getSource().setValueState("None");
						evt.getSource().setValueStateText(null);
					} else {
						evt.getSource().setValueState("Error");
						evt.getSource().setValueStateText("Formato inválido.");
						this.gPrecinto2 = 1;
					}
				} else {
					evt.getSource().setValueState("None");
					evt.getSource().setValueStateText(null);
				}

				evt.getSource().setValue(sTexto);
			},

			btnEditarPesadoPuerto: function (evt) {

				this.getView().byId("idBloque12").setVisible(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idBloque22").setVisible(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idBloque32").setVisible(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idBloque42").setVisible(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idBloque52").setVisible(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idBloque62").setVisible(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idChkIndVsc2").setSelected(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idChkDocMerExt2").setSelected(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idCbxDocRel2").setSelectedKey("91"); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptDocRelacionado2").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptNumTransporte2").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptNumItem2").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptContenedor2").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptPrecinto2").setValue(""); //MM-20250717-0053-MEJORA

				console.log("btnEditarPesadoPuerto");
				var model = this.getView().getModel();
				var objeto = evt.getSource().getBindingContext().getObject();
				console.log(objeto);
				this.ordenIngPes = objeto;
				var llave = {};
				llave = objeto;
				var vector = [];
				vector.push(llave);
				model.setProperty("/ordeIngSeleccionado", vector);
				model.setProperty("/listaUbicacionCreacionMen", []);
				var listaSexo = model.getProperty("/listaSexo");
				var ID = "INSPESMOD";
				var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + objeto.ID + "/" + null +
					"/" + null +
					"/" + null + "/" + null;
				console.log(texto);
				var nuevo = this.funcionAjax(texto); //MM-20250717-0053-MEJORA-PONER
				/* var nuevo = this.met_odata_2(); */ //MM-20250717-0053-MEJORA-QUITAR
				console.log(nuevo);
				try {
					this.tipoPesada = "INICIOPESADA";
					this.ubicacioCreacionnselectionChange();
					if (this.idEscenarioSAP === "7") {
						this.obtenerProAlmAlm("EDITAR");
						this.getView().byId("idLinkPesadoPuerto32").setText("Pesada en Almacén");
						this.getView().byId("idPanelCrear5Edit").setHeaderText("Editar Pesado en Almacén");
						this.getView().byId("idTituloEditarPesadoP").setText("Editar pesado en Almacén");

						this.getView().byId("idComboAlmAlmEdit").setVisible(true);
						this.getView().byId("idLabelProAlmAlmEdit").setVisible(true);
						this.getView().byId("idLabelOCAlmAlmEdit").setVisible(false);
						this.getView().byId("idButtonValidarEdit").setVisible(false);
						this.getView().byId("idToolbarValidarOCEdit").setVisible(false);
						this.getView().byId("idPesoPesado6Edit").setVisible(false);
						this.getView().byId("idGuardarPeso5Edit").setEnabled(true);

						this.getView().byId("idUbicacionPesPuertoEdit").setVisible(false);
						this.getView().byId("idComboUbicacion5MenEdit").setVisible(false);
						this.getView().byId("idComboUbicacion5Edit").setVisible(true);

						var firstItem = this.getView().byId("idComboUbicacion5Edit").getItems()[0];
						var ubicacion = nuevo.contenido.ITAB[0].ID_UBI;
						console.log("UBICACION");
						console.log(ubicacion);
						if (ubicacion !== "" && ubicacion !== null && ubicacion !== undefined) {
							this.getView().byId("idComboUbicacion5Edit").setSelectedKey(ubicacion);
						} else {
							this.getView().byId("idComboUbicacion5Edit").setSelectedItem(firstItem, true);
						}
						firstItem = this.getView().byId("idComboAlmAlmEdit").getItems()[0];
						var material = nuevo.contenido.ITAB[0].MATNR;
						console.log("MATERIAL");
						console.log(material);
						if (material !== "" && material !== null && material !== undefined) {
							this.getView().byId("idComboAlmAlmEdit").setSelectedKey(material);
						} else {
							this.getView().byId("idComboAlmAlmEdit").setSelectedItem(firstItem, true);
						}

					} else if (this.idEscenarioSAP === "9") {
						this.getView().byId("idComboAlmAlmEdit").setVisible(false);
						this.getView().byId("idLabelProAlmAlmEdit").setVisible(false);
						this.getView().byId("idLabelOCAlmAlmEdit").setVisible(true);
						this.getView().byId("idUbicacionPesPuertoEdit").setVisible(false);
						this.getView().byId("idComboUbicacion5MenEdit").setVisible(true);
						this.getView().byId("idComboUbicacion5Edit").setVisible(false);

						this.getView().byId("idButtonValidarEdit").setVisible(true);
						this.getView().byId("idToolbarValidarOCEdit").setVisible(true);
						this.getView().byId("idComboAlmAlmEdit").setValue("");
						//	this.getView().byId("idProductoOCEdit").setValue(objeto.PRODUCTO);
						this.getView().byId("idGuardarPeso5Edit").setEnabled(false);
						this.getView().byId("idPesoPesado6Edit").setVisible(true);
						this.getView().byId("idLinkPesadoPuerto32").setText("Pesado en almacén de proveedor");
						this.getView().byId("idPanelCrear5Edit").setHeaderText("Editar pesado en almacén de proveedor");
						this.getView().byId("idTituloEditarPesadoP").setText("Editar pesado en almacén de proveedor");
						this.getView().byId("idPesoPesado6Edit").setValue(nuevo.contenido.ITAB[0].ORDEN_COMPRA);
						//	idProveedorOCEdit
						this.btnValidarOC3(nuevo.contenido.ITAB[0].ID_UBI);
					} else {
						this.getView().byId("idComboAlmAlmEdit").setVisible(false);
						this.getView().byId("idLabelProAlmAlmEdit").setVisible(false);
						this.getView().byId("idLabelOCAlmAlmEdit").setVisible(true);
						this.getView().byId("idUbicacionPesPuertoEdit").setVisible(true);
						this.getView().byId("idComboUbicacion5MenEdit").setVisible(false);
						this.getView().byId("idComboUbicacion5Edit").setVisible(false);

						this.getView().byId("idButtonValidarEdit").setVisible(true);
						this.getView().byId("idToolbarValidarOCEdit").setVisible(true);
						this.getView().byId("idComboAlmAlmEdit").setValue("");
						this.getView().byId("idProductoOCEdit").setValue(nuevo.contenido.ITAB[0].MATNR);
						this.getView().byId("idGuardarPeso5Edit").setEnabled(false);
						this.getView().byId("idPesoPesado6Edit").setVisible(true);

						this.getView().byId("idLinkPesadoPuerto32").setText("Pesado en Puerto");
						this.getView().byId("idPanelCrear5Edit").setHeaderText("Editar Pesado en Puerto");
						this.getView().byId("idTituloEditarPesadoP").setText("Editar pesado en Puerto");
						this.getView().byId("idPesoPesado6Edit").setValue(nuevo.contenido.ITAB[0].ORDEN_COMPRA);
						this.btnValidarOC2();

						if (nuevo.contenido.ITAB[0].MERCADERIA_EXT === "X") {
							this.getView().byId("idBloque12").setVisible(true); //MM-20250717-0053-MEJORA
							this.getView().byId("idBloque22").setVisible(true); //MM-20250717-0053-MEJORA
							this.getView().byId("idBloque32").setVisible(true); //MM-20250717-0053-MEJORA
							this.getView().byId("idBloque42").setVisible(true); //MM-20250717-0053-MEJORA
							this.getView().byId("idBloque52").setVisible(true); //MM-20250717-0053-MEJORA
							this.getView().byId("idBloque62").setVisible(true); //MM-20250717-0053-MEJORA
							this.getView().byId("idChkIndVsc2").setSelected(nuevo.contenido.ITAB[0].INDICADOR_VACIO === "X" ? true : false); //MM-20250717-0053-MEJORA
							this.getView().byId("idChkDocMerExt2").setSelected(nuevo.contenido.ITAB[0].MERCADERIA_EXT === "X" ? true : false); //MM-20250717-0053-MEJORA
							this.getView().byId("idCbxDocRel2").setSelectedKey(nuevo.contenido.ITAB[0].DOC_RELACIONADO); //MM-20250717-0053-MEJORA
							this.getView().byId("idIptDocRelacionado2").setValue(nuevo.contenido.ITAB[0].NUMERO_MC); //MM-20250717-0053-MEJORA
							this.getView().byId("idIptNumTransporte2").setValue(nuevo.contenido.ITAB[0].NUMERO_DOC_TRANSPORTE); //MM-20250717-0053-MEJORA
							this.getView().byId("idIptNumItem2").setValue(nuevo.contenido.ITAB[0].NUMERO_ITEM); //MM-20250717-0053-MEJORA
							this.getView().byId("idIptContenedor2").setValue(nuevo.contenido.ITAB[0].NUMERO_CONTENEDOR); //MM-20250717-0053-MEJORA
							this.getView().byId("idIptPrecinto2").setValue(nuevo.contenido.ITAB[0].NUMERO_PRECINTO); //MM-20250717-0053-MEJORA
							this.getView().byId("idCbxTipLoc2").setSelectedKey(nuevo.contenido.ITAB[0].TIPO_LOCACION); //MM-20250717-0053-MEJORA
							if (nuevo.contenido.ITAB[0].TIPO_LOCACION === "1") {
								this.getView().byId("idCbxCodPrt2").setSelectedKey(nuevo.contenido.ITAB[0].CODIGO_PUERTO); //MM-20250717-0053-MEJORA
								this.getView().byId("idCbxCodArt2").setSelectedKey("0"); //MM-20250717-0053-MEJORA
							} else if (nuevo.contenido.ITAB[0].TIPO_LOCACION === "2") {
								this.getView().byId("idCbxCodPrt2").setSelectedKey("0"); //MM-20250717-0053-MEJORA
								this.getView().byId("idCbxCodArt2").setSelectedKey(nuevo.contenido.ITAB[0].CODIGO_AEROPUERTO); //MM-20250717-0053-MEJORA
							}
						} else {
							this.getView().byId("idBloque12").setVisible(true); //MM-20250717-0053-MEJORA
							this.getView().byId("idBloque22").setVisible(false); //MM-20250717-0053-MEJORA
							this.getView().byId("idBloque32").setVisible(false); //MM-20250717-0053-MEJORA
							this.getView().byId("idBloque42").setVisible(false); //MM-20250717-0053-MEJORA
							this.getView().byId("idBloque52").setVisible(false); //MM-20250717-0053-MEJORA
							this.getView().byId("idBloque62").setVisible(false); //MM-20250717-0053-MEJORA
							this.getView().byId("idChkIndVsc2").setSelected(false); //MM-20250717-0053-MEJORA
							this.getView().byId("idChkDocMerExt2").setSelected(false); //MM-20250717-0053-MEJORA
							this.getView().byId("idCbxDocRel2").setSelectedKey("91"); //MM-20250717-0053-MEJORA
							this.getView().byId("idIptDocRelacionado2").setValue(""); //MM-20250717-0053-MEJORA
							this.getView().byId("idIptNumTransporte2").setValue(""); //MM-20250717-0053-MEJORA
							this.getView().byId("idIptNumItem2").setValue(""); //MM-20250717-0053-MEJORA
							this.getView().byId("idIptContenedor2").setValue(""); //MM-20250717-0053-MEJORA
							this.getView().byId("idIptPrecinto2").setValue(""); //MM-20250717-0053-MEJORA
							this.getView().byId("idCbxTipLoc2").setSelectedKey("1"); //MM-20250717-0053-MEJORA
							this.getView().byId("idCbxCodPrt2").setSelectedKey("0"); //MM-20250717-0053-MEJORA
							this.getView().byId("idCbxCodArt2").setSelectedKey("0"); //MM-20250717-0053-MEJORA
						}
					}
					this.getView().byId("idPesoPesado5Edit").setValue(nuevo.contenido.ITAB[0].PESO);
					model.setProperty("/editarPesada", nuevo.contenido.ITAB);

					var fecha01 = new Date();
					var fechaSplit = nuevo.contenido.ITAB[0].FEC_INGRESO.split("-");
					var horaSplit = nuevo.contenido.ITAB[0].HOR_INGRESO.split(":");
					this.guiaGlobal = nuevo.contenido.ITAB[0].GUIA;
					fecha01.setFullYear(parseInt(fechaSplit[0].toString()), parseInt(fechaSplit[1].toString()) - 1, parseInt(fechaSplit[2].toString()));
					fecha01.setHours(parseInt(horaSplit[0].toString()));
					fecha01.setMinutes(parseInt(horaSplit[1].toString()));
					fecha01.setSeconds(parseInt(horaSplit[2].toString()));
					var fecha02 = new Date();
					var fechaSplit2 = nuevo.contenido.ITAB[0].FEC_SALIDA.split("-");
					var horaSplit2 = nuevo.contenido.ITAB[0].HOR_INGRESO.split(":");
					fecha02.setFullYear(parseInt(fechaSplit2[0].toString()), parseInt(fechaSplit2[1].toString()) - 1, parseInt(fechaSplit2[2].toString()));
					fecha02.setHours(parseInt(horaSplit2[0].toString()));
					fecha02.setMinutes(parseInt(horaSplit2[1].toString()));
					fecha02.setSeconds(parseInt(horaSplit2[2].toString()));
					this.getView().byId("DTP35Edit").setDateValue(fecha01);
					this.getView().byId("DTP45Edit").setDateValue(fecha02);
					this.getView().byId("idComentarioPesaje5Edit").setValue(nuevo.contenido.ITAB[0].COMENTARIO);
					this.getView().byId("idOrdenIngresoSeleccionado5Edit").getBinding("rows").refresh(true);
					var firstItem = this.getView().byId("idComboUbicacion6Edit").getItems()[0];
					var destino = nuevo.contenido.ITAB[0].DESTINO;
					if (destino !== "" && destino !== null && destino !== undefined) {
						this.getView().byId("idComboUbicacion6Edit").setSelectedKey(destino);
					} else {
						this.getView().byId("idComboUbicacion6Edit").setSelectedItem(firstItem, true);
					}

					this.getView().byId("idLinkPesadoPuerto32").setVisible(true);

					this.pressGo("detailEditarPesadoPuerto");

				} catch (err) {
					this.guiaGlobal = "";
					model.setProperty("/editarPesada", []);
					console.log(err);
				}
				// var vector = [];
				// var vectorDet = [];
				// var vectorPos = [];
				// var llave = {};
				// var llaveDet = {};
				// var llavePos = {};
				// if (nuevo.estado === "Exito") {
				// 	var fecha01 = new Date();
				// 	this.getView().byId("DTPGranja1Jaba01").setDateValue(fecha01);
				// 	var fecha02 = new Date();
				// 	// this.getView().byId("DTPGranja2Jaba01").setDateValue(fecha02);
				// 	this.getView().byId("idPesoPromJaba01").setValue("0");
				// 	this.granjaSelectionChange();
				// 	this.productoSelectionChange();
				// 	this.proveedorSelectionChange();
				// 	var cabecera = nuevo.contenido.ITAB[0].PESAJEJABA_CAB2;
				// 	var detalle = nuevo.contenido.ITAB[0].PESAJEJABA_DET2;
				// 	var posicion = nuevo.contenido.ITAB[0].PESAJEJABA_POS2;
				// 	var maximo = 0;
				// 	for (var a = 0; a < cabecera.length; a++) {
				// 		llave = {};
				// 			var calculoPos = a + 1;
				// 			maximo = calculoPos;
				// 			llave.POS = calculoPos.toString();
				// 		llave.ID = cabecera[a].ID;
				// 		llave.GRANJA = cabecera[a].ID_UBI;
				// 		llave.FARMNO = cabecera[a].ID_UBI;
				// 		llave.GRANJA_TXT = cabecera[a].DES_GRANJA;
				// 		llave.DOCUMENTO = cabecera[a].GUIA;
				// 		var fecIngreso = cabecera[a].FEC_INGRESO.split("-");
				// 		llave.FEC_INGRESO = fecIngreso[0] + "" + fecIngreso[1] + fecIngreso[2];
				// 			var fecSalida = cabecera[a].FEC_SALIDA.split("-");
				// 		llave.FEC_SALIDA = fecSalida[0] + "" + fecSalida[1] + fecSalida[2];
				// 			var horIngreso = cabecera[a].HOR_INGRESO.split(":");
				// 		llave.HOR_INGRESO = horIngreso[0] + "" + horIngreso[1] + horIngreso[2];
				// 			var horSalida = cabecera[a].HOR_SALIDA.split(":");
				// 		llave.HOR_SALIDA =  horSalida[0] + "" + horSalida[1] + horSalida[2];
				// 		llave.INGRESO = llave.HOR_INGRESO + " - " + llave.FEC_INGRESO;
				// 		llave.SALIDA = llave.HOR_SALIDA + " - " + llave.FEC_SALIDA;
				// 		llave.PRECINTO = cabecera[a].PRECINTO;
				// 		llave.CERRADO = cabecera[a].CERRADO;
				// 		llave.COMENTARIO = cabecera[a].COMENTARIO;
				// 		llave.ERNAM = cabecera[a].ERNAM;
				// 		llave.PESO_PROM = cabecera[a].PESO_ENVASE;
				// 		llave.ERDAT = cabecera[a].ERDAT;
				// 		llave.ERZET = cabecera[a].ERZET;
				// 		llave.AENAM = cabecera[a].AENAM;
				// 		llave.AEDAT = cabecera[a].AEDAT;
				// 		llave.AEZET = cabecera[a].AEZET;
				// 		llave.SERIE_DISPOSITIVO = cabecera[a].SERIE_DISPOSITIVO;
				// 		llave.DES_GRANJA = cabecera[a].DES_GRANJA;
				// 		vectorDet = [];
				// 		for (var b = 0; b < detalle.length; b++) {
				// 			if(cabecera[a].ID_UBI === detalle[b].ID_UBI){
				// 			llaveDet = {};
				// 			llaveDet.GRANJA = detalle[b].ID_UBI;
				// 			//llaveDet.ID = detalle[b].ID;
				// 			llaveDet.ID =detalle[b].CORRELATIVO;
				// 			llaveDet.GALPON = detalle[b].GALPON;
				// 			llaveDet.CORRELATIVO = detalle[b].CORRELATIVO;
				// 			llaveDet.CORRAL = detalle[b].CORRAL;
				// 			llaveDet.GRANJA_TXT = cabecera[a].DES_GRANJA;
				// 			llaveDet.PRODUCTO = detalle[b].MATNR;
				// 			llaveDet.LOTE = detalle[b].LOTE_MTECH;
				// 			llaveDet.LIFNR_CAP = detalle[b].LIFNR_CAP;
				// 			llaveDet.PROINICIOFEC = detalle[b].FEC_INICIO;
				// 			llaveDet.PROFINALFEC = detalle[b].FEC_FINAL;
				// 			llaveDet.PROINICIOHOUR = detalle[b].HOR_INICIO;
				// 			llaveDet.PROFINALHOUR = detalle[b].HOR_FINAL;
				// 			llaveDet.CANTJABAS = detalle[b].TOTAL_JABAS;
				// 			llaveDet.CANTTOTAL = detalle[b].TOTAL_POLLOS;
				// 				llaveDet.RESTANTE = detalle[b].TOTAL_POLLOS;
				// 				var sCantPesadas = (parseInt(detalle[b].TOTAL_POLLOS.toString()) / parseInt(detalle[b].UND_JABA_P.toString())) / parseInt(detalle[b].TOTAL_JABAS.toString());
				// 				var sValEntero = Math.ceil(sCantPesadas);
				// 				llaveDet.CANTPESAJE = sValEntero.toString(); 
				// 			llaveDet.POLLOJABA = detalle[b].UND_JABA_P;
				// 			llaveDet.SEXO = detalle[b].UND_SEXO;
				// 			var sexo = "";
				// 			for(var s=0; s<listaSexo.length; s++){
				// 				if(detalle[b].UND_SEXO === listaSexo[s].cod){
				// 					sexo = listaSexo[s].des;
				// 				}
				// 			}
				// 			llaveDet.SEXO_TXT = llaveDet.SEXO + " - " + sexo ;
				// 			llaveDet.PESOPOLLO = detalle[b].PESO_PROM;
				// 			var productoSinCero = parseInt(llaveDet.PRODUCTO.toString());
				// 			llaveDet.PRODUCTO_TXT = detalle[b].DES_PRODUCTO + " - " + productoSinCero;
				// 			llaveDet.ESTADO = "Completo";
				// 			vectorPos = [];
				// 			var calculoCantJaba = 0;
				// 			for (var c = 0; c < posicion.length; c++) {
				// 				// if(posicion[c].CORRELATIVO === detalle[b].CORRELATIVO){
				// 				if(posicion[c].CORRELATIVO === detalle[b].CORRELATIVO && posicion[c].ID === detalle[b].ID && posicion[c].ID_UBI === detalle[b].ID_UBI
				// 				&& posicion[c].GALPON === detalle[b].GALPON && posicion[c].CORRAL === detalle[b].CORRAL && posicion[c].MATNR === detalle[b].MATNR && posicion[c].UND_SEXO === detalle[b].UND_SEXO){
				// 				llavePos = {};
				// 				llavePos.GRANJA_TXT = cabecera[a].DES_GRANJA;
				// 				llavePos.ID =  parseInt(posicion[c].POSI.toString()).toString();
				// 				llavePos.GRANJA = posicion[c].ID_UBI;
				// 				llavePos.GALPON = posicion[c].GALPON;
				// 				llavePos.CORRAL = posicion[c].CORRAL;
				// 				llavePos.PRODUCTO = posicion[c].MATNR;
				// 				llavePos.SEXO = posicion[c].UND_SEXO;
				// 				llavePos.CORRELATIVO = posicion[c].CORRELATIVO;
				// 				llavePos.POS =  parseInt(posicion[c].POSI.toString()).toString();
				// 				llavePos.LIFNR_CAP = posicion[c].LIFNR_CAP;
				// 				llavePos.LOTE_MTECH = posicion[c].LOTE_MTECH;
				// 				llavePos.FEC_INICIO = posicion[c].FEC_INICIO;
				// 				llavePos.FEC_FINAL = posicion[c].FEC_FINAL;
				// 				llavePos.IDPES = posicion[c].IDPES;
				// 				llavePos.VALOR = posicion[c].PESAJE;
				// 				//llavePos.TOTALPESADA = posicion[c].AVES_PESADA;
				// 				llavePos.TOTALPESADA = parseInt(posicion[c].UND_JABA_P.toString()) * parseInt(posicion[c].CANT_JABAS.toString());
				// 					llaveDet.RESTANTE = parseInt(llaveDet.RESTANTE.toString()) - llavePos.TOTALPESADA;
				// 				llavePos.JABAS_PESADA = posicion[c].JABAS_PESADA;
				// 				llavePos.PESO_PROM = posicion[c].PESO_PROM;
				// 					llavePos.POLLOJABA = posicion[c].PESO_PROM;
				// 				llavePos.EDITABLE = false;
				// 				llavePos.UND_JABA_P = posicion[c].UND_JABA_P;
				// 				llavePos.CANT_JABAS = posicion[c].CANT_JABAS;
				// 				llavePos.CANTJABA  = posicion[c].CANT_JABAS;
				// 				llavePos.CANTJABA2 = posicion[c].CANT_JABAS;
				// 				llavePos.CANTJABA22 = posicion[c].CANT_JABAS;							
				// 				// llavePos.RESTANTE = posicion[c].CANT_JABAS;
				// 				calculoCantJaba += parseInt(posicion[c].CANT_JABAS.toString());
				// 				vectorPos.push(llavePos);
				// 				}
				// 			}
				// 			llaveDet.SUMACANTJABA =calculoCantJaba;
				// 			llaveDet.PESAJE = vectorPos;
				// 			vectorDet.push(llaveDet);
				// 			}
				// 		}
				// 		llave.DETALLE = vectorDet;
				// 		vector.push(llave);
				// 	}
				// 	console.log(vector);
				// 	model.setProperty("/orgJabasGranja", vector);
				// 		this.getView().byId("idTableJabaAgregarJaba01").clearSelection();
				// 			this.getView().byId("idTablaJabaGranjaJaba01").clearSelection();

				// 			this.getView().byId("idAgregarJabaDet01").setEnabled(false);
				// 	model.setProperty("/ordeIngSeleccionadoGranja", []);
				// 	model.setProperty("/listTablaJabaAgregado", []);
				// 	model.setProperty("/listaGalpon", []);
				// 	model.setProperty("/listaLoteMtche", []);
				// 	this.getView().byId("idGalponJabas01").setValue("");
				// 	this.pathJabas = null;
				// 	this.getView().byId("idGalponJabas01").setEnabled(false);
				// 	this.getView().byId("idProductoJabas01").setEnabled(false);
				// 	this.getView().byId("DTPATR3J01").setEnabled(false);
				// 	this.getView().byId("DTPATR4J01").setEnabled(false);
				// 	this.getView().byId("idCantJabaMacho2Crear01").setEnabled(false);
				// 	this.getView().byId("idPolloJabaMacho2Crear01").setEnabled(false);
				// 	this.getView().byId("idcorralJabas01").setEnabled(false);
				// 	this.getView().byId("idPesoPromHJ01").setEnabled(false);
				// 	this.getView().byId("idSexoJaba01").setEnabled(false);
				// 	this.getView().byId("idProveedorJaba01").setEnabled(false);
				// 	this.conteoGranja = maximo++;
				// 	this.pressGo("detailEditarJaba");
				// 	// PESAJEJABA_CAB2

				// 	// 	for (var a = 0; a < orgJabasGranja.length; a++) {
				// 	// 	for (var d = 0; d < orgJabasGranja[a].DETALLE.length; d++) {
				// 	// 		for (var p = 0; p < detalle.PESAJE.length; p++) {
				// 	// 			llavePos = {};
				// 	// 			llavePos.MANDT = "";
				// 	// 			llavePos.ID = ordeIngSeleccionado[0].ID;
				// 	// 			llavePos.ID_UBI = orgJabasGranja[a].GRANJA;;
				// 	// 			llavePos.GALPON = detalle.GALPON;
				// 	// 			llavePos.MATNR = detalle.PRODUCTO;
				// 	// 			llavePos.UND_SEXO = detalle.SEXO.toString();
				// 	// 			llavePos.LIFNR_CAP = "";
				// 	// 			llavePos.CORRAL = detalle.CORRAL;
				// 	// 			llavePos.LOTE_MTECH = detalle.LOTE;
				// 	// 			llavePos.FEC_INICIO = detalle.PROINICIOFEC;
				// 	// 			llavePos.FEC_FINAL = detalle.PROFINALFEC;
				// 	// 			llavePos.POSI = detalle.PESAJE[p].POS;
				// 	// 			llavePos.PESAJE = detalle.PESAJE[p].VALOR;
				// 	// 			llavePos.CANT_JABAS = detalle.PESAJE[p].CANT_JABAS;
				// 	// 			llavePos.PESO_PROM = detalle.PESAJE[p].PESO_PROM;
				// 	// 			llavePos.UND_JABA_P = detalle.PESAJE[p].UND_JABA_P;
				// 	// 			ZTSD_PES_JAB_POS.push(llavePos);
				// 	// 		}
				// 	// 	}

				// 	// }

				// 	// var llaveOrdenPeso = {};
				// 	// var detalle = nuevo.contenido.ITAB[0].CAPTURA_DET2;
				// 	// console.log(detalle);
				// 	// var i;
				// 	// var vector = [];
				// 	// var vectorDet = [];
				// 	// var llaveDet = {};
				// 	// for (i = 0; i < nuevo.contenido.ITAB[0].CAPTURA_CAB2.length; i++) {
				// 	// 	llaveOrdenPeso = {};
				// 	// 	var fechaingreso = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].FEC_INGRESO.split("-");
				// 	// 	var fechasalida = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].FEC_SALIDA.split("-");
				// 	// 	var horaingreso = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].HOR_INGRESO.split(":");
				// 	// 	var horasalida = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].HOR_SALIDA.split(":");
				// 	// 	llaveOrdenPeso.GRANJA = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI;
				// 	// 	llaveOrdenPeso.GRANJA_TXT = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DES_GRANJA;
				// 	// 	llaveOrdenPeso.PRECINTO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].PRECINTO;
				// 	// 	llaveOrdenPeso.FARMNO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI;
				// 	// 	llaveOrdenPeso.DESTINO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DESTINO;
				// 	// 	llaveOrdenPeso.DESTINO_TXT = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DESTINO + " - " + nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DES_DESTINO;

				// 	// 	llaveOrdenPeso.INGRESO = horaingreso[0] + horaingreso[1] + horaingreso[2] + " - " + fechaingreso[0] + fechaingreso[1] +
				// 	// 		fechaingreso[2];
				// 	// 	llaveOrdenPeso.SALIDA = horasalida[0] + horasalida[1] + horasalida[2] + " - " + fechasalida[0] + fechasalida[1] +
				// 	// 		fechasalida[2];
				// 	// 	llaveOrdenPeso.FEC_INGRESO = fechaingreso[0] + "" + fechaingreso[1] +
				// 	// 		fechaingreso[2];
				// 	// 	llaveOrdenPeso.HORA_INGRESO = horaingreso[0] + "" + horaingreso[1] + horaingreso[2];
				// 	// 	llaveOrdenPeso.FEC_SALIDA = fechasalida[0] + "" + fechasalida[1] +
				// 	// 		fechasalida[2];
				// 	// 	llaveOrdenPeso.HORA_SALIDA = horasalida[0] + "" + horasalida[1] + horasalida[2];
				// 	// 	llaveOrdenPeso.CERRADO = false;
				// 	// 	// 	if (this.idSeccionSAP !== "2") {
				// 	// 	// llaveOrdenPeso.DOCUMENTO = "-";
				// 	// 	// 	}else{
				// 	// 	llaveOrdenPeso.DOCUMENTO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].GUIA;
				// 	// 	// }
				// 	// 	llaveOrdenPeso.POS = i.toString();
				// 	// 	vectorDet = [];
				// 	// 	for (var j = 0; j < detalle.length; j++) {
				// 	// 		if (nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI === detalle[j].ID_UBI) {
				// 	// 			llaveDet = {};
				// 	// 			var fechaingresoDet = detalle[j].FEC_INICIO.split("-");
				// 	// 			var fechasalidaDet = detalle[j].FEC_FINAL.split("-");
				// 	// 			var horaingresoDet = detalle[j].HOR_INICIO.split(":");
				// 	// 			var horasalidaDet = detalle[j].HOR_FINAL.split(":");
				// 	// 			llaveDet.PROINICIO = horaingresoDet[0] + horaingresoDet[1] + horaingresoDet[2] + " - " + fechaingresoDet[0] + fechaingresoDet[
				// 	// 					1] +
				// 	// 				fechaingresoDet[2];
				// 	// 			llaveDet.PROINICIOFEC = fechaingresoDet[0] + "" + fechaingresoDet[1] +
				// 	// 				fechaingresoDet[2];
				// 	// 			llaveDet.PROINICIOHOUR = horaingresoDet[0] + "" + horaingresoDet[1] +
				// 	// 				horaingresoDet[2];
				// 	// 			llaveDet.PROFINAL = horasalidaDet[0] + horasalidaDet[1] + horasalidaDet[2] + " - " + fechasalidaDet[0] + fechasalidaDet[1] +
				// 	// 				fechasalidaDet[2];
				// 	// 			llaveDet.PROFINALFEC = fechasalidaDet[0] + "" + fechasalidaDet[1] +
				// 	// 				fechasalidaDet[2];
				// 	// 			llaveDet.PROFINALHOUR = horasalidaDet[0] + "" + horasalidaDet[1] +
				// 	// 				horasalidaDet[2];
				// 	// 			if (this.idSeccionSAP === "2") {
				// 	// 				llaveDet.CANTCERDO = detalle[j].CANT_ANIMALES;
				// 	// 			} else {
				// 	// 				llaveDet.CANTCERDO = "";
				// 	// 			}
				// 	// 			llaveDet.CANTJABMACHO = detalle[j].TOTAL_JABAS_M;
				// 	// 			llaveDet.POLLJABMACHO = detalle[j].UND_JABA_M;
				// 	// 			llaveDet.POLLJABHEMBRA = detalle[j].UND_JABA_H;
				// 	// 			llaveDet.CANTJABHEMBRA = detalle[j].TOTAL_JABAS_H;
				// 	// 			llaveDet.CORRAL = detalle[j].CORRAL;
				// 	// 			llaveDet.PESOPROMMACHO = detalle[j].PESO_PROM_M;
				// 	// 			llaveDet.PESOPROMHEMBRA = detalle[j].PESO_PROM_H;
				// 	// 			llaveDet.GALPON_TXT = detalle[j].GALPON;
				// 	// 			llaveDet.GALPON = detalle[j].GALPON;
				// 	// 			llaveDet.PRODUCTO_TXT = detalle[j].DES_PRODUCTO + " - " + detalle[j].MATNR;
				// 	// 			llaveDet.PRODUCTO = detalle[j].MATNR;
				// 	// 			llaveDet.LIFNR_CAP = detalle[j].LIFNR_CAP;
				// 	// 			// var valorId = j + 1;
				// 	// 			// llaveDet.ID = valorId;
				// 	// 			llaveDet.ID = detalle[j].CORRELATIVO;
				// 	// 			vectorDet.push(llaveDet);
				// 	// 		}
				// 	// 	}
				// 	// 	llaveOrdenPeso.DETALLE = vectorDet;
				// 	// 	vector.push(llaveOrdenPeso);
				// 	// }
				// 	// this.conteoGranja = nuevo.contenido.ITAB[0].CAPTURA_CAB2.length;
				// 	// console.log(vector);
				// 	// model.setProperty("/orgAtrapadoGranja", vector);
				// 	// this.pressGo("detailEditarAtrapado");
				// } else if (nuevo.estado === "Error") {
				// 	this.generarMensajeError2(nuevo);
				// 	sap.m.MessageToast.show("No se pudo realizar la acción del editado.");
				// } else {
				// 	this.generarMensajeError2("Defecto");
				// 	sap.m.MessageToast.show("No se pudo realizar la acción del editado.");
				// }
			},
			ordencreaTransportistaChange: function () {
				var model = this.getView().getModel();
				var agregar = false;
				var texto = "/DEV/sap/bc/zsd_sist_desp/ORDDMCREA/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
					null + "/" +
					null + "/" + null;
				try {
					console.log("CLIENTE AQUI");
					console.log(texto);
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						try {
							model.setProperty("/TransportistaDialog", objeto.contenido.ITAB[0].TI_TRANSPORTISTA); //TI_TRANSPORTISTA
							model.setProperty("/ClienteDialog", objeto.contenido.ITAB[0].TI_KUNNR);
							model.setProperty("/ConductoresDialog", objeto.contenido.ITAB[0].TI_CONDUCTOR);
						} catch (err) {
							console.log(err);
							model.setProperty("/TransportistaDialog", []);
							model.setProperty("/ClienteDialog", []);
							model.setProperty("/ConductoresDialog", []);

						}
					} else if (objeto.estado === "Error") {
						model.setProperty("/TransportistaDialog", []);
						model.setProperty("/ClienteDialog", []);
						model.setProperty("/ConductoresDialog", []);

					} else {
						model.setProperty("/TransportistaDialog", []);
						// this.generarMensajeError2("Defecto");
						model.setProperty("/VehiculoDialog", []);
						model.setProperty("/ClienteDialog", []);
						model.setProperty("/ConductoresDialog", []);
					}

				} catch (err) {
					model.setProperty("/TransportistaDialog", []);
					// this.generarMensajeError2("Defecto");
					model.setProperty("/VehiculoDialog", []);
					model.setProperty("/ClienteDialog", []);
					model.setProperty("/ConductoresDialog", []);
				}
			},

			filtrarPesadoPuerto: function () {
				var canContinue = true;
				var inputs = [
					this.getView().byId("idComboTraCli2")
				];
				jQuery.each(inputs, function (i, input) {
					if (!input.getSelectedItem()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				if (canContinue) {
					var transportista = this.getView().byId("idComboTraCli2").getSelectedItem().getKey();

					var aFilters = [];
					var filter;
					if (transportista !== "TODOS") {
						filter = new sap.ui.model.Filter("TRANSPORTISTA", sap.ui.model.FilterOperator.EQ, transportista);
						aFilters.push(filter);
					}
					var binding = this.getView().byId("idTableAtrapado2").getBinding("rows");
					binding.filter(aFilters, "Application");
					sap.m.MessageToast.show("Se aplicaron los filtros correctamente.");
				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere ingresar todos los selectores de filtro."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});
					dialog.open();
				}
			},
			filtrarOrdenIngreso: function () {
				var canContinue = true;
				var inputs = [
					this.getView().byId("combobox1"),
					this.getView().byId("combobox2"),
					this.getView().byId("combobox3")
				];
				jQuery.each(inputs, function (i, input) {
					if (!input.getSelectedItem()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				if (canContinue) {
					var transportista = this.getView().byId("combobox2").getSelectedItem().getKey();
					var vehiculos = this.getView().byId("combobox1").getSelectedItem().getKey();
					var conductores = this.getView().byId("combobox3").getSelectedItem().getKey();

					var aFilters = [];
					var filter;
					if (transportista !== "TODOS") {
						filter = new sap.ui.model.Filter("TRANSPORTISTA", sap.ui.model.FilterOperator.EQ, transportista);
						aFilters.push(filter);
					}
					if (vehiculos !== "TODOS") {
						filter = new sap.ui.model.Filter("VEHICULO", sap.ui.model.FilterOperator.EQ, vehiculos);
						aFilters.push(filter);
					}
					if (conductores !== "TODOS") {
						filter = new sap.ui.model.Filter("CONDUCTOR", sap.ui.model.FilterOperator.EQ, conductores);
						aFilters.push(filter);
					}
					var binding = this.getView().byId("idTableOrdenes").getBinding("rows");
					binding.filter(aFilters, "Application");
					sap.m.MessageToast.show("Se aplicaron los filtros correctamente.");
				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere ingresar todos los selectores de filtro."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});
					dialog.open();
				}
			},
			filtrarAtrapado: function () {
				var canContinue = true;
				var inputs = [
					this.getView().byId("idComboTraCli"),
					this.getView().byId("idComboAtrCli")
				];
				jQuery.each(inputs, function (i, input) {
					if (!input.getSelectedItem()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				if (canContinue) {
					var transportista = this.getView().byId("idComboTraCli").getSelectedItem().getKey();
					var cliente = this.getView().byId("idComboAtrCli").getSelectedItem().getKey();

					var aFilters = [];
					var filter;
					if (transportista !== "TODOS") {
						filter = new sap.ui.model.Filter("TRANSPORTISTA", sap.ui.model.FilterOperator.EQ, transportista);
						aFilters.push(filter);
					}
					if (cliente !== "TODOS") {
						filter = new sap.ui.model.Filter("KUNNR", sap.ui.model.FilterOperator.EQ, cliente);
						aFilters.push(filter);
					}
					var binding = this.getView().byId("idTableAtrapado").getBinding("rows");
					binding.filter(aFilters, "Application");
					sap.m.MessageToast.show("Se aplicaron los filtros correctamente.");
				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere ingresar todos los selectores de filtro."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});
					dialog.open();
				}
			},
			filtrarPesaje: function () {
				var canContinue = true;
				var inputs = [
					this.getView().byId("idClienteCombo"),
					this.getView().byId("idUbicacionCombo")
				];
				jQuery.each(inputs, function (i, input) {
					if (!input.getSelectedItem()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				if (canContinue) {
					var cliente = this.getView().byId("idClienteCombo").getSelectedItem().getKey();
					var ubicacion = this.getView().byId("idUbicacionCombo").getSelectedItem().getKey();

					var aFilters = [];
					var filter;
					if (cliente !== "TODOS") {
						filter = new sap.ui.model.Filter("KUNNR", sap.ui.model.FilterOperator.EQ, cliente);
						aFilters.push(filter);
					}
					if (ubicacion !== "TODOS") {
						filter = new sap.ui.model.Filter("ID_UBI", sap.ui.model.FilterOperator.EQ, ubicacion);
						aFilters.push(filter);
					}
					var binding = this.getView().byId("idTablePesada").getBinding("rows");
					binding.filter(aFilters, "Application");
					sap.m.MessageToast.show("Se aplicaron los filtros correctamente.");
				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere ingresar todos los selectores de filtro."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});
					dialog.open();
				}
			},
			filtrarLavado: function () {
				var canContinue = true;
				var inputs = [
					this.getView().byId("idComboClienteLav1"),
					this.getView().byId("idComboUbicacionLav1")
				];
				jQuery.each(inputs, function (i, input) {
					if (!input.getSelectedItem()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				if (canContinue) {
					var cliente = this.getView().byId("idComboClienteLav1").getSelectedItem().getKey();
					var ubicacion = this.getView().byId("idComboUbicacionLav1").getSelectedItem().getKey();

					var aFilters = [];
					var filter;
					if (cliente !== "TODOS") {
						filter = new sap.ui.model.Filter("KUNNR", sap.ui.model.FilterOperator.EQ, cliente);
						aFilters.push(filter);
					}
					if (ubicacion !== "TODOS") {
						filter = new sap.ui.model.Filter("ID_UBI", sap.ui.model.FilterOperator.EQ, ubicacion);
						aFilters.push(filter);
					}
					var binding = this.getView().byId("idTableLavado").getBinding("rows");
					binding.filter(aFilters, "Application");
					sap.m.MessageToast.show("Se aplicaron los filtros correctamente.");
				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere ingresar todos los selectores de filtro."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});
					dialog.open();
				}
			},
			filtrarOrdenIngreso2: function (combo1, combo2, combo3, boton, mensaje, fechaC, tabla) {
				var canContinue = true;
				var inputs = [
					this.getView().byId(combo1),
					this.getView().byId(combo2),
					this.getView().byId(combo3)
				];
				jQuery.each(inputs, function (i, input) {
					if (!input.getSelectedItem()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				if (canContinue) {
					var transportista = this.getView().byId(combo2).getSelectedItem().getKey();
					var vehiculos = this.getView().byId(combo1).getSelectedItem().getKey();
					var conductores = this.getView().byId(combo3).getSelectedItem().getKey();

					var aFilters = [];
					var filter;
					if (transportista !== "TODOS") {
						filter = new sap.ui.model.Filter("TRANSPORTISTA", sap.ui.model.FilterOperator.EQ, transportista);
						aFilters.push(filter);
					}
					if (vehiculos !== "TODOS") {
						filter = new sap.ui.model.Filter("VEHICULO", sap.ui.model.FilterOperator.EQ, vehiculos);
						aFilters.push(filter);
					}
					if (conductores !== "TODOS") {
						filter = new sap.ui.model.Filter("CONDUCTOR", sap.ui.model.FilterOperator.EQ, conductores);
						aFilters.push(filter);
					}
					var binding = this.getView().byId(tabla).getBinding("rows");
					binding.filter(aFilters, "Application");
					sap.m.MessageToast.show("Se aplicaron los filtros correctamente.");
				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere ingresar todos los selectores de filtro."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});
					dialog.open();
				}
			},
			busqueda: function () {

				// var fechaActual = new Date();
				// this.getView().byId("pickerDespacho1").setDateValue(fechaActual);

				this.getView().setBusy(true);
				this.getView().addStyleClass("sapUiSizeCompact");
				var date = this.getView().byId("pickerDespacho1").getValue();
				if (date === undefined || date === null || date === "") {
					date = new Date();
					this.getView().byId("pickerDespacho1").setDateValue(date);
					date = this.getView().byId("pickerDespacho1").getValue();
					console.log(date);
				}
				this.getView().byId("labelCliente").setVisible(true);
				this.getView().byId("name").setVisible(true);
				this.getView().byId("name2").setVisible(true);
				var split = date.split("/");
				var dia = split[0];
				var mes = split[1];
				var ano = split[2];
				console.log(dia, mes, ano);
				if (dia.toString().length === 1) {
					dia = "0" + dia;
				}
				if (mes.toString().length === 1) {
					mes = "0" + mes;
				}
				var fecha = ano + "" + mes + "" + dia;
				var ID = "ORDINBU";
				var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + fecha + "/" + null +
					"/" + null +
					"/" + null + "/" + null;
				console.log(texto);

				//2023-0035-20230321
				this.gOpcionSecEsc = "";
				if ((this.idSeccionSAP === "1" && this.idEscenarioSAP === "2") || (this.idSeccionSAP === "2" && this.idEscenarioSAP === "2") || (this.idSeccionSAP === "3" && this.idEscenarioSAP === "2")) {
					this.gOpcionSecEsc = "x";
				}
				console.log(this.gOpcionSecEsc);
				//2023-0035-20230321

				// if (this.idSeccionSAP === "3") {
				// 	this.getView().byId("labelCliente").setVisible(false);
				// 	this.getView().byId("name").setVisible(false);
				// 	this.getView().byId("name2").setVisible(false);
				// }
				var objeto = this.funcionAjax(texto);
				console.log("DESPUES DE LA FUNCION");
				console.log(objeto);
				this.getView().byId("combobox2").setEnabled(false);
				this.getView().byId("combobox1").setEnabled(false);
				this.getView().byId("combobox3").setEnabled(false);
				this.getView().byId("idFilterBusquedaOI").setEnabled(false);

				if (objeto.estado === "Exito") {
					this.getView().byId("idFecOrdIng").setText("Fecha seleccionada : " + dia + "/" + mes + "/" + ano);
					this.getView().byId("idFecOrdIng").setType("Success");
					this.getView().getModel().setProperty("/listTablaOrdenes", objeto.contenido.ITAB);
					this.getView().byId("combobox2").setEnabled(true);
					this.getView().byId("combobox1").setEnabled(true);
					this.getView().byId("combobox3").setEnabled(true);
					this.getView().byId("idFilterBusquedaOI").setEnabled(true);
					sap.m.MessageToast.show("Se realizó la búsqueda con éxito.");

					this.obtenerDatosComboBoxOC();
				} else if (objeto.estado === "Error") {
					this.generarMensajeError2(objeto);
					this.getView().byId("idFecOrdIng").setText("Fecha seleccionada : " + dia + "/" + mes + "/" + ano);
					this.getView().byId("idFecOrdIng").setType("Information");
					this.getView().getModel().setProperty("/listTablaOrdenes", []);
					sap.m.MessageToast.show("No se pudo obtener las Ordenes de Ingreso.");
				} else {
					this.getView().byId("idFecOrdIng").setText("Fecha de despacho sin seleccionar");
					this.getView().byId("idFecOrdIng").setType("Information");
					this.generarMensajeError2(objeto);
					this.getView().getModel().setProperty("/listTablaOrdenes", []);
					sap.m.MessageToast.show("No se pudo obtener las Ordenes de Ingreso.");
				}
				this.getView().setBusy(false);
				this.getView().byId("idTableOrdenes").getBinding("rows").refresh(true);
			},
			busqueda2: function (combo1, combo2, combo3, boton, mensaje, fechaC, tabla) {
				console.log("busqueda2");
				this.getView().setBusy(true);
				this.getView().addStyleClass("sapUiSizeCompact");
				var date = this.getView().byId(fechaC).getValue();
				var split = date.split("/");
				var dia = split[0];
				var mes = split[1];
				var ano = split[2];
				if (dia.toString().length === 1) {
					dia = "0" + dia;
				}
				if (mes.toString().length === 1) {
					mes = "0" + mes;
				}
				var fecha = ano + "" + mes + "" + dia;
				var ID = this.tipoBusOI;
				// if(this.idEscenarioSAP == "3"){
				// 	ID = "PESACNU";
				// }

				var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + fecha + "/" + null +
					"/" + null +
					"/" + null + "/" + null;
				console.log(texto);
				var objeto = this.funcionAjax(texto);
				console.log(objeto);
				this.getView().byId(combo2).setEnabled(false);
				this.getView().byId(combo1).setEnabled(false);
				this.getView().byId(combo3).setEnabled(false);
				this.getView().byId(boton).setEnabled(false);
				if (objeto.estado === "Exito") {
					this.getView().byId(mensaje).setText("Fecha seleccionada : " + dia + "/" + mes + "/" + ano);
					this.getView().byId(mensaje).setType("Success");
					var llave = {};
					var vector = [];
					for (var i = 0; i < objeto.contenido.ITAB.length; i++) {
						llave = {};
						llave = objeto.contenido.ITAB[i];
						llave.seleccionado = false;
						llave.clistTablaOrdenesPosición = i;
						vector.push(llave);
					}
					console.log(vector);
					this.getView().getModel().setProperty("/listTablaBusOrdenes", vector);
					this.getView().byId(combo2).setEnabled(true);
					this.getView().byId(combo1).setEnabled(true);
					this.getView().byId(combo3).setEnabled(true);
					this.getView().byId(boton).setEnabled(true);
					sap.m.MessageToast.show("Se realizó la búsqueda con éxito.");
					//	this.ordencreaClienteChange();

					this.obtenerDatosComboBoxOC2(combo1, combo2, combo3, boton, mensaje, fechaC, tabla);
				} else if (objeto.estado === "Error") {
					this.generarMensajeError2(objeto);
					this.getView().byId(mensaje).setText("Fecha seleccionada : " + dia + "/" + mes + "/" + ano);
					this.getView().byId(mensaje).setType("Information");
					this.getView().getModel().setProperty("/listTablaBusOrdenes", []);
					sap.m.MessageToast.show("No se pudo obtener las Ordenes de Ingreso.");
				} else {
					this.getView().byId(mensaje).setText("Fecha de despacho sin seleccionar");
					this.getView().byId(mensaje).setType("Information");
					this.generarMensajeError2(objeto);
					this.getView().getModel().setProperty("/listTablaBusOrdenes", []);
					sap.m.MessageToast.show("No se pudo obtener las Ordenes de Ingreso.");
				}
				this.getView().setBusy(false);
				this.getView().byId(tabla).getBinding("rows").refresh(true);
			},
			busquedaPesadaIncial: function (estado) {
				this.getView().setBusy(true);
				this.getView().addStyleClass("sapUiSizeCompact");
				var date = this.getView().byId("pickerIngreso1").getValue();
				var split = date.split("/");
				var dia = split[0];
				var mes = split[1];
				var ano = split[2];
				if (dia.toString().length === 1) {
					dia = "0" + dia;
				}
				if (mes.toString().length === 1) {
					mes = "0" + mes;
				}
				var fecha = ano + "" + mes + "" + dia;
				if (this.tipoPesada === "INICIO") {
					var ID = "PESINIBU";
				} else if (this.tipoPesada === "FINAL") {
					var ID = "PESFIBU";
				} else {
					var ID = "PESREFBU";
				}
				var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + fecha + "/" + null +
					"/" + null +
					"/" + null + "/" + null;
				console.log(texto);
				var objeto = this.funcionAjax(texto);
				console.log(objeto);
				this.getView().byId("idUbicacionCombo").setEnabled(false);
				this.getView().byId("idClienteCombo").setEnabled(false);
				this.getView().byId("idFilterBusquedaPes").setEnabled(false);
				if (objeto.estado === "Exito") {
					this.getView().byId("idFecPesIni").setText("Fecha despacho : " + dia + "/" + mes + "/" + ano);
					this.getView().byId("idFecPesIni").setType("Success");
					this.getView().getModel().setProperty("/listTablaPesadaInicial", objeto.contenido.ITAB);
					this.getView().byId("idUbicacionCombo").setEnabled(true);
					this.getView().byId("idClienteCombo").setEnabled(true);
					this.getView().byId("idFilterBusquedaPes").setEnabled(true);
					sap.m.MessageToast.show("Se realizó la búsqueda con éxito.");

					this.obtenerDatosComboBoxPes();
				} else if (objeto.estado === "Error") {
					this.generarMensajeError2(objeto);
					this.getView().byId("idFecPesIni").setText("Fecha despacho : " + dia + "/" + mes + "/" + ano);
					this.getView().byId("idFecPesIni").setType("Information");
					this.getView().getModel().setProperty("/listTablaPesadaInicial", []);
					this.getView().byId("idFilterBusquedaPes").setEnabled(false);
					if (this.tipoPesada === "INICIO") {
						sap.m.MessageToast.show("No se pudo obtener el Listado de Pesado Inicial.");
					} else if (this.tipoPesada === "FINAL") {
						sap.m.MessageToast.show("No se pudo obtener el Listado de Pesado Final.");
					} else {
						sap.m.MessageToast.show("No se pudo obtener el Listado de Pesado Referencial.");
					}
				} else {
					this.getView().byId("idFecPesIni").setText("Fecha de ingreso sin seleccionar");
					this.getView().byId("idFecPesIni").setType("Information");
					this.generarMensajeError2(objeto);
					this.getView().getModel().setProperty("/listTablaPesadaInicial", []);
					this.getView().byId("idFilterBusquedaPes").setEnabled(false);
					if (this.tipoPesada === "INICIO") {
						sap.m.MessageToast.show("No se pudo obtener el Listado de Pesado Inicial.");
					} else if (this.tipoPesada === "FINAL") {
						sap.m.MessageToast.show("No se pudo obtener el Listado de Pesado Final.");
					} else {
						sap.m.MessageToast.show("No se pudo obtener el Listado de Pesado Referencial.");
					}
				}
				this.getView().setBusy(false);
				this.getView().byId("idTablePesada").getBinding("rows").refresh(true);
			},
			sumaJabas: function (jaba01, jaba02) {
				if (jaba01 === "" || jaba01 === null || jaba01 === undefined) {
					jaba01 = 0;
				} else {
					jaba01 = parseInt(jaba01.toString());
				}
				if (jaba02 === "" || jaba02 === null || jaba02 === undefined) {
					jaba02 = 0;
				} else {
					jaba02 = parseInt(jaba02.toString());
				}
				var calculo = jaba02 + jaba01;
				return calculo;

			},
			busquedaAtrapado: function (estado) {
				this.getView().setBusy(true);
				this.getView().addStyleClass("sapUiSizeCompact");
				var date = this.getView().byId("pickerIngresoA").getValue();
				var split = date.split("/");
				var dia = split[0];
				var mes = split[1];
				var ano = split[2];
				if (dia.toString().length === 1) {
					dia = "0" + dia;
				}
				if (mes.toString().length === 1) {
					mes = "0" + mes;
				}
				// if (this.idEscenarioSAP === "3") {
				// 	this.subEscenario = 3;
				// }
				var fecha = ano + "" + mes + "" + dia;
				var ID = "CAPAVBU";
				var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + fecha + "/" + null +
					"/" + null +
					"/" + null + "/" + null;
				console.log(texto);
				this.gGlobalTextoIdSap = ID + "-" + this.idSeccionSAP + "-" + this.idEscenarioSAP; //20230413
				var objeto = this.funcionAjax(texto);
				console.log(objeto);
				this.getView().byId("idComboAtrCli").setEnabled(false);
				this.getView().byId("idComboTraCli").setEnabled(false);
				this.getView().byId("idFilterAtr").setEnabled(false);
				if (objeto.estado === "Exito") {
					this.getView().byId("idFecAtrapado").setText("Fecha despacho : " + dia + "/" + mes + "/" + ano);
					this.getView().byId("idFecAtrapado").setType("Success");
					this.getView().getModel().setProperty("/listTablaAtrapado", objeto.contenido.ITAB);
					this.getView().byId("idComboAtrCli").setEnabled(true);
					this.getView().byId("idComboTraCli").setEnabled(true);
					this.getView().byId("idFilterAtr").setEnabled(true);
					sap.m.MessageToast.show("Se realizó la búsqueda con éxito.");

					this.obtenerDatosComboBoxAtrapado();
				} else if (objeto.estado === "Error") {
					this.generarMensajeError2(objeto);
					this.getView().byId("idFecAtrapado").setText("Fecha despacho : " + dia + "/" + mes + "/" + ano);
					this.getView().byId("idFecAtrapado").setType("Information");
					this.getView().getModel().setProperty("/listTablaAtrapado", []);
					this.getView().byId("idFilterAtr").setEnabled(false);
					sap.m.MessageToast.show("No se pudo obtener el Listado de Atrapado.");
				} else {
					this.getView().byId("idFecAtrapado").setText("Fecha de despacho sin seleccionar");
					this.getView().byId("idFecAtrapado").setType("Information");
					this.generarMensajeError2(objeto);
					this.getView().getModel().setProperty("/listTablaAtrapado", []);
					this.getView().byId("idFilterAtr").setEnabled(false);
					sap.m.MessageToast.show("No se pudo obtener el Listado de Atrapado.");
				}
				this.getView().setBusy(false);
				this.getView().byId("idTableAtrapado").getBinding("rows").refresh(true);
			},

			met_odata: function () { //MM-20250717-0053-MEJORA

				return [
					{
						"ID": "5000014585",
						"ESTADO": "2",
						"DESC_ESTADO": "Cerrado de Insumos",
						"ID_UBI": "M005",
						"DES_UBI": "DEPSA",
						"DESTINO": "M010",
						"DES_DESTINO": "PAB MEDIO MUNDO LOG",
						"TRANSPORTISTA": "0090000021",
						"NAME_TRANSP": "SERVICIO DE TRANSPORTES ROSMAR E.I.",
						"CONDUCTOR": "",
						"NAME_CONDUC": "",
						"VEHICULO": "ABE-863",
						"CARRETA": "AER-997",
						"PRODUCTO": "TORTA DE SOYA",
						"FEC_INGRESO": "2021-09-22",
						"FEC_SALIDA": "2021-09-22",
						"HOR_INGRESO": "10:27:48",
						"HOR_SALIDA": "10:27:48",
						"PESO": 32000.0,
						"COMENTARIO": "TORTA DE SOYA A GRANEL - MN -ULTRA ESTERHAZY - DEPSA OQUENDO\n",
						"ERNAM": "TROSMAR",
						"ERDAT": "2021-09-22",
						"ERZET": "10:18:59",
						"AENAM": "",
						"AEDAT": "0000-00-00",
						"AEZET": "00:00:00"
					}
				]
			},

			met_odata_2: function () { //MM-20250717-0053-MEJORA

				return {
					contenido: {
						ITAB: [
							{
								"ID": "5000014585",
								"ID_UBI": "M005",
								"DESTINO": "M010",
								"GUIA": "09-T164-0005540",
								"FEC_INGRESO": "2021-09-22",
								"FEC_SALIDA": "2021-09-22",
								"HOR_INGRESO": "10:27:48",
								"HOR_SALIDA": "10:27:48",
								"PESO": 32000.0,
								"PESO_RECEP": 32000.0,
								"COMENTARIO": "TORTA DE SOYA A GRANEL - MN -ULTRA ESTERHAZY - DEPSA OQUENDO\n",
								"ORDEN_COMPRA": "4500014508",
								"MATNR": "",
								"CANTIDAD": 0.0,
								"MERCADERIA_EXT": "X",
								"DOC_RELACIONADO": "2",
								"NUMERO_MC": "MMM-12345678",
								"NUMERO_DOC_TRANSPORTE": "MMM-12345678",
								"NUMERO_ITEM": "MMM-12345678",
								"INDICADOR_VACIO": "",
								"NUMERO_CONTENEDOR": "MMMM1234567",
								"NUMERO_PRECINTO": "123ABC,DEF456,GHI789"
							}
						]
					},
					estado: "Exito"
				}
			},

			met_odata_3: function () { //MM-20250717-0053-MEJORA

				return {
					contenido: {
						ITAB: [
							{
								"GUIA_CAB": [
									{
										"ORDEN_INGRESO": "5000014585",
										"RAZON_SOCIAL": "REDONDOS S.A.",
										"DIR_RAZON_SOCIAL": "AV. LOS CONQUISTADORES 1118 INT. 501 LIMA Y CALLAO SAN ISIDRO -",
										"RUC_RAZON_SOCIAL": "20221084684",
										"FECHA_GUIA": "20210922",
										"SERIE_CORRELATIVO": "09-T164-0005540",
										"DIR_PARTIDA": "070101 - AV. OQUENDO NRO. 9201 Z.I. ZONA INDUSTRIAL CALLAO CALLAO CALLAO",
										"DESTINATARIO": "REDONDOS S.A.",
										"DIR_DESTINO": "150812 - PANAMERICANA NORTE KM. 170.6 VEGUETA HUAURA LIMA",
										"RUC_CLIENTE": "20221084684",
										"TRANSPORTISTA": "SERVICIO DE TRANSPORTES ROSMAR E.I.",
										"RUC_TRANSPORTISTA": "20340065639",
										"PLACA_VEHICULO": "ABE-863",
										"PLACA_CARRETA": "AER-997",
										"CERT_INSCRIP": "151836545",
										"NRO_LICENCIA": "Q-47813388",
										"CHOFER": "RUBEN TAPIA AMBIA",
										"MOTIVO": "TRASLADO ENTRE ESTABLECIMIENTOS DE UNA MISMA EMPRESA",
										"GRANJA": "",
										"PRECINTOS": "",
										"PESO_TOTAL_APROX": "          32000.000",
										"VALOR_RESUMEN": "nlhURHkD6Rcks/4ofwFKzhIV+vQ=",
										"RESOLUCION_SUNAT": "",
										"CDR": "",
										"FECHA_ENT_BIENES": "20210922",
										"DIR_BALANZA": "",
										"CANTIDAD_CAB": 0.0,
										"ZZ_CARRETA": "1244",
										"ZZ_TARJETA_CIRCULA": "TRG-525"
									}
								],
								"GUIA_DET": [
									{
										"CANTIDAD": "          32000.000",
										"UM": "KGM",
										"CODIGO": "2500491",
										"DESCRIPCION": "TORTA DE SOYA"
									}
								]
							}
						]
					},
					estado: "Exito"
				}
			},

			busquedaAtrapado2: function (estado) {
				this.getView().setBusy(true);
				this.getView().addStyleClass("sapUiSizeCompact");
				var date = this.getView().byId("pickerIngresoA2").getValue();
				var split = date.split("/");
				var dia = split[0];
				var mes = split[1];
				var ano = split[2];
				if (dia.toString().length === 1) {
					dia = "0" + dia;
				}
				if (mes.toString().length === 1) {
					mes = "0" + mes;
				}
				var fecha = ano + "" + mes + "" + dia;
				var ID = "PINIPUEBU";
				var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + fecha + "/" + null +
					"/" + null +
					"/" + null + "/" + null;
				console.log(texto);
				var objeto = this.funcionAjax(texto);
				console.log(objeto);
				// this.getView().byId("idComboAtrCli2").setEnabled(false);
				this.getView().byId("idComboTraCli2").setEnabled(false);
				this.getView().byId("idFilterAtr2").setEnabled(false);
				if (objeto.estado === "Exito") {
					this.getView().byId("idFecAtrapado2").setText("Fecha despacho : " + dia + "/" + mes + "/" + ano);
					this.getView().byId("idFecAtrapado2").setType("Success");
					this.getView().getModel().setProperty("/listTablaAtrapado", objeto.contenido.ITAB);
					// this.getView().byId("idComboAtrCli2").setEnabled(true);
					this.getView().byId("idComboTraCli2").setEnabled(true);
					this.getView().byId("idFilterAtr2").setEnabled(true);
					sap.m.MessageToast.show("Se realizó la búsqueda con éxito.");

					this.obtenerDatosComboBoxAtrapado();
				} else if (objeto.estado === "Error") {
					this.generarMensajeError2(objeto);
					this.getView().byId("idFecAtrapado2").setText("Fecha despacho : " + dia + "/" + mes + "/" + ano);
					this.getView().byId("idFecAtrapado2").setType("Information");
					this.getView().getModel().setProperty("/listTablaAtrapado", []); //MM-20250717-0053-MEJORA-QUITAR this.met_odata()
					this.getView().byId("idFilterAtr2").setEnabled(false);
					sap.m.MessageToast.show("No se pudo obtener el Listado de Pesado.");
				} else {
					this.getView().byId("idFecAtrapado2").setText("Fecha de despacho sin seleccionar");
					this.getView().byId("idFecAtrapado2").setType("Information");
					this.generarMensajeError2(objeto);
					this.getView().getModel().setProperty("/listTablaAtrapado", []); //MM-20250717-0053-MEJORA-QUITAR this.met_odata()
					this.getView().byId("idFilterAtr2").setEnabled(false);
					sap.m.MessageToast.show("No se pudo obtener el Listado de Pesado.");
				}
				this.getView().setBusy(false);
				this.getView().byId("idTableAtrapado2").getBinding("rows").refresh(true);
			},
			busquedaJabas: function (estado) {
				this.getView().setBusy(true);
				this.getView().addStyleClass("sapUiSizeCompact");
				var date = this.getView().byId("pickerIngresoJ").getValue();
				var split = date.split("/");
				var dia = split[0];
				var mes = split[1];
				var ano = split[2];
				if (dia.toString().length === 1) {
					dia = "0" + dia;
				}
				if (mes.toString().length === 1) {
					mes = "0" + mes;
				}
				var fecha = ano + "" + mes + "" + dia;
				var ID = "PESJABU";
				var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + fecha + "/" + null +
					"/" + null +
					"/" + null + "/" + null;
				console.log(texto);
				this.gGlobalTextoIdSap = ID + "-" + this.idSeccionSAP + "-" + this.idEscenarioSAP; //20230413
				var objeto = this.funcionAjax(texto);
				console.log(objeto);
				this.getView().byId("idComboJabCli").setEnabled(false);
				this.getView().byId("idComboJabTrans").setEnabled(false);
				this.getView().byId("idFilterJab").setEnabled(false);
				if (objeto.estado === "Exito") {
					this.getView().byId("idFecJabas").setText("Fecha despacho : " + dia + "/" + mes + "/" + ano);
					this.getView().byId("idFecJabas").setType("Success");
					this.getView().getModel().setProperty("/listTablaJabas", objeto.contenido.ITAB);
					this.getView().byId("idComboJabCli").setEnabled(true);
					this.getView().byId("idComboJabTrans").setEnabled(true);
					this.getView().byId("idFilterJab").setEnabled(true);
					sap.m.MessageToast.show("Se realizó la búsqueda con éxito.");

					this.obtenerDatosComboBoxJabas();
				} else if (objeto.estado === "Error") {
					this.generarMensajeError2(objeto);
					this.getView().byId("idFecJabas").setText("Fecha despacho : " + dia + "/" + mes + "/" + ano);
					this.getView().byId("idFecJabas").setType("Information");
					this.getView().getModel().setProperty("/listTablaJabas", []);
					this.getView().byId("idFilterJab").setEnabled(false);
					sap.m.MessageToast.show("No se pudo obtener el Listado de Jabas.");
				} else {
					this.getView().byId("idFecJabas").setText("Fecha de despacho sin seleccionar");
					this.getView().byId("idFecJabas").setType("Information");
					this.generarMensajeError2(objeto);
					this.getView().getModel().setProperty("/listTablaJabas", []);
					this.getView().byId("idFilterJab").setEnabled(false);
					sap.m.MessageToast.show("No se pudo obtener el Listado de Jabas.");
				}
				this.getView().setBusy(false);
				this.getView().byId("idTableJabas").getBinding("rows").refresh(true);
			},
			busquedaLavado: function (estado) {
				this.getView().setBusy(true);
				this.getView().addStyleClass("sapUiSizeCompact");
				var date = this.getView().byId("pickerIngresoL").getValue();
				var split = date.split("/");
				var dia = split[0];
				var mes = split[1];
				var ano = split[2];
				if (dia.toString().length === 1) {
					dia = "0" + dia;
				}
				if (mes.toString().length === 1) {
					mes = "0" + mes;
				}
				var fecha = ano + "" + mes + "" + dia;
				var ID = "LAVBU";
				var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + fecha + "/" + null +
					"/" + null +
					"/" + null + "/" + null;
				console.log(texto);
				var objeto = this.funcionAjax(texto);
				console.log(objeto);
				this.getView().byId("idComboUbicacionLav1").setEnabled(false);
				this.getView().byId("idComboClienteLav1").setEnabled(false);
				this.getView().byId("idFilterLav").setEnabled(false);
				if (objeto.estado === "Exito") {
					this.getView().byId("idFecLavado").setText("Fecha seleccionado : " + dia + "/" + mes + "/" + ano);
					this.getView().byId("idFecLavado").setType("Success");
					this.getView().getModel().setProperty("/listTablaLavado", objeto.contenido.ITAB);
					this.getView().byId("idComboUbicacionLav1").setEnabled(true);
					this.getView().byId("idComboClienteLav1").setEnabled(true);
					this.getView().byId("idFilterLav").setEnabled(true);
					sap.m.MessageToast.show("Se realizó la búsqueda con éxito.");
					this.obtenerDatosComboBoxLavado();
				} else if (objeto.estado === "Error") {
					this.generarMensajeError2(objeto);
					this.getView().byId("idFecLavado").setText("Fecha seleccionado : " + dia + "/" + mes + "/" + ano);
					this.getView().byId("idFecLavado").setType("Information");
					this.getView().getModel().setProperty("/listTablaLavado", []);
					this.getView().byId("idFilterLav").setEnabled(false);
					sap.m.MessageToast.show("No se pudo obtener el Listado de Lavado.");
				} else {
					this.getView().byId("idFecLavado").setText("Fecha de ingreso sin seleccionar");
					this.getView().byId("idFecPesIni").setType("Information");
					this.generarMensajeError2(objeto);
					this.getView().getModel().setProperty("/listTablaLavado", []);
					this.getView().byId("idFilterLav").setEnabled(false);
					sap.m.MessageToast.show("No se pudo obtener el Listado de Lavado.");
				}
				this.getView().setBusy(false);
				this.getView().byId("idTableLavado").getBinding("rows").refresh(true);
			},
			busquedaOIOrigen: function (estado) {
				this.getView().setBusy(true);
				var valor = this.getView().byId("idOrdenTrans").getValue();
				var error = false;
				var ordenIngresoOrigen = this.getView().getModel().getProperty("/ordenIngresoOrigen");
				var ordenIngresoDestino = this.getView().getModel().getProperty("/ordenIngresoDestino");
				for (var i = 0; i < ordenIngresoDestino.length; i++) {
					if (parseInt(ordenIngresoDestino[i].ID.toString()).toString() === valor) {
						error = true;
					}
				}

				if (!error) {
					var ID = "OITRAS";
					var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + valor + "/" + null +
						"/" + null +
						"/" + null + "/" + null;
					console.log(texto);
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						this.getView().byId("idOIMensaje").setText("Orden de Ingreso origen seleccionada : " + valor);
						this.getView().byId("idOIMensaje").setType("Success");
						objeto.contenido.ITAB[0].NUEVA = "0";
						objeto.contenido.ITAB[0].NUEVA2 = "0";
						objeto.contenido.ITAB[0].TIPO = "O";
						this.getView().getModel().setProperty("/ordenIngresoOrigen", objeto.contenido.ITAB);
						sap.m.MessageToast.show("Se obtuvo la orden de ingreso " + valor + " con éxito.");
						this.validarBotonTransbordo();
					} else if (objeto.estado === "Error") {
						this.generarMensajeError2(objeto);
						this.getView().byId("idOIMensaje").setText("Orden de ingreso origen sin seleccionar.");
						this.getView().byId("idOIMensaje").setType("Information");
						this.getView().getModel().setProperty("/ordenIngresoOrigen", []);
						sap.m.MessageToast.show("No se pudo obtener la orden de ingreso " + valor + ".");
					} else {
						this.getView().byId("idOIMensaje").setText("Orden de ingreso origen sin seleccionar.");
						this.getView().byId("idOIMensaje").setType("Information");
						this.getView().getModel().setProperty("/ordenIngresoOrigen", []);
						this.generarMensajeError2(objeto);
						sap.m.MessageToast.show("No se pudo obtener la orden de ingreso " + valor + ".");
					}
					this.getView().setBusy(false);
					this.getView().byId("idTableOIOrigen").getBinding("rows").refresh(true);
				} else {
					this.getView().setBusy(false);
					sap.m.MessageToast.show("La orden de ingreso " + valor + " ya ha sido agregado como destino.");
				}
			},
			evtChangeTransbordo: function (evt) {
				var objeto = evt.getSource().getBindingContext().getObject();
				var path = evt.getSource().getBindingContext().getPath();
				console.log(objeto);
				var valor = evt.getSource().getValue();
				if (valor !== null && valor !== undefined) {
					if (valor === "") {
						evt.getSource().setValue("0");
						this.getView().getModel().setProperty(path + "/NUEVA", "0");
						this.getView().getModel().setProperty(path + "/NUEVA2", "0");
					} else {
						valor = parseFloat(parseFloat(valor.toString()).toFixed(2));
						if (valor === objeto.PESO) {
							evt.getSource().setValue(objeto.NUEVA2);
							this.getView().getModel().setProperty(path + "/NUEVA", objeto.NUEVA2);
							sap.m.MessageToast.show("La nueva cantidad no puede ser igual a la propuesta.");
						} else if (valor < objeto.PESO) {
							this.getView().getModel().setProperty(path + "/NUEVA2", valor.toString());
							evt.getSource().setValue(valor.toString());
							this.getView().getModel().setProperty(path + "/NUEVA", valor.toString());
						} else {
							evt.getSource().setValue(objeto.NUEVA2);
							this.getView().getModel().setProperty(path + "/NUEVA", objeto.NUEVA2);
							sap.m.MessageToast.show("La nueva cantidad no puede ser mayor a la propuesta.");
						}
					}
				} else {
					evt.getSource().setValue("0");
					this.getView().getModel().setProperty(path + "/NUEVA", "0");
					this.getView().getModel().setProperty(path + "/NUEVA2", "0");
				}
				this.validarBotonTransbordo();
				console.log(valor);
			},
			evtChangeTransbordo2: function (evt) {
				var objeto = evt.getSource().getBindingContext().getObject();
				var path = evt.getSource().getBindingContext().getPath();
				console.log(objeto);
				var valor = evt.getSource().getValue();

				if (valor !== null && valor !== undefined) {
					if (valor === "") {
						evt.getSource().setValue("0");
						this.getView().getModel().setProperty(path + "/NUEVA", "0");
						this.getView().getModel().setProperty(path + "/NUEVA2", "0");
					} else {
						valor = parseFloat(parseFloat(valor.toString()).toFixed(2));
						if (valor === objeto.PESO) {
							evt.getSource().setValue(objeto.NUEVA2);
							this.getView().getModel().setProperty(path + "/NUEVA", objeto.NUEVA2);
							sap.m.MessageToast.show("La nueva cantidad no puede ser igual a la propuesta.");
						} else if (valor > objeto.PESO) {
							this.getView().getModel().setProperty(path + "/NUEVA2", valor.toString());
							evt.getSource().setValue(valor.toString());
							this.getView().getModel().setProperty(path + "/NUEVA", valor.toString());
						} else {
							evt.getSource().setValue(objeto.NUEVA2);
							this.getView().getModel().setProperty(path + "/NUEVA", objeto.NUEVA2);
							sap.m.MessageToast.show("La nueva cantidad no puede ser menor a la propuesta.");
						}
					}
				} else {
					evt.getSource().setValue("0");
					this.getView().getModel().setProperty(path + "/NUEVA", "0");
					this.getView().getModel().setProperty(path + "/NUEVA2", "0");
				}
				this.validarBotonTransbordo();
				console.log(valor);
			},
			busquedaOIOrigen2: function (estado) {
				this.getView().setBusy(true);
				var valor = this.getView().byId("idOrdenTrans2").getValue();
				var error = false;
				var mensaje = "";
				var ordenIngresoOrigen = this.getView().getModel().getProperty("/ordenIngresoOrigen");
				if (ordenIngresoOrigen.length === 0) {
					error = true;
					mensaje = "Se requiere primero agregar una orden de ingreso origen.";
				}
				for (var i = 0; i < ordenIngresoOrigen.length; i++) {
					if (parseInt(ordenIngresoOrigen[i].ID.toString()).toString() === valor) {
						error = true;
						mensaje = "La orden de ingreso " + valor + " ya ha sido agregado como origen.";
					}
				}
				var ordenIngresoDestino = this.getView().getModel().getProperty("/ordenIngresoDestino");
				for (var i = 0; i < ordenIngresoDestino.length; i++) {
					if (parseInt(ordenIngresoDestino[i].ID.toString()).toString() === valor) {
						error = true;
						mensaje = "La orden de ingreso " + valor + " ya ha sido agregado como destino.";
					}
				}
				if (ordenIngresoDestino.length === 2) {
					error = true;
					mensaje = "Ya se han registrado dos ordenes de ingreso destino.";
				}

				if (!error) {
					var ID = "OITRAS";
					var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + valor + "/" + null +
						"/" + null +
						"/" + null + "/" + null;
					console.log(texto);
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						if (ordenIngresoOrigen[0].TRANSPORTISTA === objeto.contenido.ITAB[0].TRANSPORTISTA) {
							this.getView().byId("idOIMensaje2").setText("Orden de Ingreso destino agregada : " + valor);
							this.getView().byId("idOIMensaje2").setType("Success");
							var propiedad = this.getView().getModel().getProperty("/ordenIngresoDestino");
							objeto.contenido.ITAB[0].NUEVA = "0";
							objeto.contenido.ITAB[0].NUEVA2 = "0";
							objeto.contenido.ITAB[0].TIPO = "D";
							propiedad.push(objeto.contenido.ITAB[0]);
							this.getView().getModel().setProperty("/ordenIngresoDestino", propiedad);
							sap.m.MessageToast.show("Se agregó la orden de ingreso " + valor + " con éxito.");
						} else {
							sap.m.MessageToast.show("La orden destino no tiene el mismo transportista de la orden de origen.");
						}

					} else if (objeto.estado === "Error") {
						this.generarMensajeError2(objeto);
						this.getView().byId("idOIMensaje2").setText("Orden de ingreso destino sin agregar.");
						this.getView().byId("idOIMensaje2").setType("Information");
						sap.m.MessageToast.show("No se pudo obtener la orden de ingreso " + valor + ".");
					} else {
						this.getView().byId("idOIMensaje2").setText("Orden de ingreso destino sin agregar.");
						this.getView().byId("idOIMensaje2").setType("Information");
						this.generarMensajeError2(objeto);
						sap.m.MessageToast.show("No se pudo obtener la orden de ingreso " + valor + ".");
					}
					this.getView().setBusy(false);
					this.getView().byId("idTableOIOrigen2").getBinding("rows").refresh(true);
					this.validarBotonTransbordo();
				} else {
					this.getView().setBusy(false);
					sap.m.MessageToast.show(mensaje);
				}
			},
			calculoDiferencia: function (peso, nueva) {
				var valor1 = peso;
				var valor2 = nueva;
				if (valor1 === null || valor1 === undefined || valor1 === "") {
					valor1 = "0";
				}
				if (valor2 === null || valor2 === undefined || valor2 === "") {
					valor2 = "0";
				}
				var calculo = parseFloat(valor1.toString()) - parseFloat(valor2.toString());
				return calculo.toFixed(2);
			},
			calculoDiferencia2: function (peso, nueva) {
				var valor1 = peso;
				var valor2 = nueva;
				if (valor1 === null || valor1 === undefined || valor1 === "") {
					valor1 = "0";
				}
				if (valor2 === null || valor2 === undefined || valor2 === "") {
					valor2 = "0";
				}
				var calculo = parseFloat(valor2.toString()) - parseFloat(valor1.toString());
				if (calculo < 0) {
					calculo = calculo * -1;
				}
				return calculo.toFixed(2);
			},
			validarBotonTransbordo: function () {
				var ordenIngresoOrigen = this.getView().getModel().getProperty("/ordenIngresoOrigen");
				var diferenciaOrigen = 0;
				var ordenIngresoDestino = this.getView().getModel().getProperty("/ordenIngresoDestino");
				var valorCero = false;
				var diferenciaDestino = 0;
				for (var i = 0; i < ordenIngresoOrigen.length; i++) {
					var valor1 = ordenIngresoOrigen[i].PESO;
					var valor2 = ordenIngresoOrigen[i].NUEVA;
					if (ordenIngresoOrigen[i].PESO === null || ordenIngresoOrigen[i].PESO === undefined || ordenIngresoOrigen[i].PESO === "") {
						valor1 = "0";
					}
					if (ordenIngresoOrigen[i].NUEVA === null || ordenIngresoOrigen[i].NUEVA === undefined || ordenIngresoOrigen[i].NUEVA === "") {
						valor2 = "0";
					}
					if (parseFloat(valor2.toString()) === 0) {
						valorCero = true;
					}
					var calculo = parseFloat(valor1.toString()) - parseFloat(valor2.toString());
					diferenciaOrigen += calculo;
				}

				for (var i = 0; i < ordenIngresoDestino.length; i++) {
					var valor1 = ordenIngresoDestino[i].PESO;
					var valor2 = ordenIngresoDestino[i].NUEVA;
					if (ordenIngresoDestino[i].PESO === null || ordenIngresoDestino[i].PESO === undefined || ordenIngresoDestino[i].PESO === "") {
						valor1 = "0";
					}
					if (ordenIngresoDestino[i].NUEVA === null || ordenIngresoDestino[i].NUEVA === undefined || ordenIngresoDestino[i].NUEVA === "") {
						valor2 = "0";
					}
					if (parseFloat(valor2.toString()) === 0) {
						valorCero = true;
					}
					var calculo = parseFloat(valor2.toString()) - parseFloat(valor1.toString());
					diferenciaDestino += calculo;
				}
				if (!valorCero) {
					diferenciaOrigen = parseFloat(diferenciaOrigen.toFixed(2));
					diferenciaDestino = parseFloat(diferenciaDestino.toFixed(2));
					if (diferenciaOrigen === 0) {
						this.getView().byId("idButtonGuardarTrans").setEnabled(false);
					} else if (diferenciaOrigen === diferenciaDestino) {
						this.getView().byId("idButtonGuardarTrans").setEnabled(true);
					} else {
						this.getView().byId("idButtonGuardarTrans").setEnabled(false);
					}
				} else {
					this.getView().byId("idButtonGuardarTrans").setEnabled(false);
				}
			},
			pressGuardarTrans: function () {
				this.getView().setBusy(true);
				this.getView().byId("idButtonGuardarTrans").setEnabled(false);
				var ti_trasbordo = [];
				var model = this.getView().getModel();
				var error = false;
				var mensaje = "";
				var ordenIngresoOrigen = model.getProperty("/ordenIngresoOrigen");
				var ordenIngresoDestino = model.getProperty("/ordenIngresoDestino");
				if (ordenIngresoOrigen.length === 0) {
					error = true;
					mensaje = "Se requiere agregar una orden de ingreso origen.";
				}
				if (ordenIngresoDestino.length === 0) {
					error = true;
					mensaje = "Se requiere agregar al menos una orden de ingreso destino.";
				}

				if (!error) {
					var llave = {};
					for (var a = 0; a < ordenIngresoOrigen.length; a++) {
						llave = {};
						llave.ID = ordenIngresoOrigen[a].ID;
						llave.PESO_N = ordenIngresoOrigen[a].NUEVA.toString();
						llave.TIPO = ordenIngresoOrigen[a].TIPO;
						ti_trasbordo.push(llave);
					}
					for (var a = 0; a < ordenIngresoDestino.length; a++) {
						llave = {};
						llave.ID = ordenIngresoDestino[a].ID;
						llave.PESO_N = ordenIngresoDestino[a].NUEVA.toString();
						llave.TIPO = ordenIngresoDestino[a].TIPO;
						ti_trasbordo.push(llave);
					}
					var ITAB = JSON.stringify(ti_trasbordo);
					var texto = "/DEV/sap/bc/zsd_sist_desp/TRAS/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
						null + "/" +
						null + "/" + null;
					console.log(texto);
					console.log(ITAB);
					$.ajax(texto, {
						type: 'GET',
						async: false,
						beforeSend: function (xhr) {
							xhr.setRequestHeader("X-CSRF-Token", "Fetch");
						},
						complete: function (xhr) {
							var token = xhr.getResponseHeader("X-CSRF-Token");
							$.ajax(texto, {
								type: 'POST',
								data: ITAB,
								beforeSend: function (xhr) {
									xhr.setRequestHeader('X-CSRF-Token', token);

								},
								success: function (response) {
									console.log(response);
									try {
										var llave = {};
										var vector = [];
										for (var r = 0; r < response.ITAB.length; r++) {
											llave = {};
											if (response.ITAB[r].MSGTYP === "S") {
												llave.type = "Success";
												llave.title = "Mensaje de éxito";
											} else if (response.ITAB[r].MSGTYP === "W") {
												llave.type = "Warning";
												llave.title = "Mensaje de alerta";
											} else {
												llave.type = "Error";
												llave.title = "Mensaje de error";
											}
											llave.id = response.ITAB[r].ID;
											llave.subtitle = response.ITAB[r].MSG;
											vector.push(llave);
										}
										model.setProperty("/ERRORES2", vector);
										sap.ui.core.BusyIndicator.hide();
										this.handleMessageViewPress("TRANSBORDO");

									} catch (err) {
										console.log(err);
										var dialog2 = new sap.m.Dialog({
											title: 'Éxito',
											type: 'Message',
											state: 'Success',
											content: new sap.m.Text({
												text: "Se realizó el trasbordo con éxito."
											}),
											beginButton: new sap.m.Button({
												text: 'Aceptar',
												press: function () {
													dialog2.close();
												}.bind(this)
											}),
											afterClose: function () {
												dialog2.destroy();
											}
										});
										dialog2.open();
									}
									this.getView().setBusy(false);
									this.getView().byId("idButtonGuardarTrans").setEnabled(true);
									model.setProperty("/ordenIngresoOrigen", []);
									model.setProperty("/ordenIngresoDestino", []);
									this.getView().byId("idOrdenTrans2").setValue("");
									this.getView().byId("idOrdenTrans").setValue("");
									this.getView().byId("idOIMensaje2").setText("Orden de ingreso destino sin seleccionar.");
									this.getView().byId("idOIMensaje").setText("Orden de ingreso origen sin seleccionar.");
									this.getView().byId("idOIMensaje").setType("Information");
									this.getView().byId("idOIMensaje2").setType("Information");
								}.bind(this),
								error: function (response) {
									this.generarMensajeError2(response);
									this.getView().setBusy(false);
									this.getView().byId("idButtonGuardarTrans").setEnabled(true);
								}.bind(this)
							});
						}.bind(this),
						success: function (response) { },
						error: function (response) {
							this.generarMensajeError2(response);
							this.getView().setBusy(false);
							this.getView().byId("idButtonGuardarTrans").setEnabled(true);
						}.bind(this)
					});
				} else {
					var dialog = new sap.m.Dialog({
						title: "Error",
						icon: "sap-icon://message-error",
						type: "Message",
						state: "Error",
						content: new sap.m.Text({
							text: mensaje,
							wrapping: true
						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});
					dialog.open();
					this.getView().setBusy(false);
					this.getView().byId("idButtonGuardarTrans").setEnabled(true);
				}
			},
			obtenerDatosComboBoxAtrapado: function () {
				var listTablaAtrapado = this.getView().getModel().getProperty("/listTablaAtrapado");
				var a = [];
				var llave = {};
				for (var i = 0; i < listTablaAtrapado.length; i++) {
					if (a.map(function (e) {
						return e.TRANSPORTISTA;
					}).indexOf(listTablaAtrapado[i].TRANSPORTISTA) === -1) {
						llave = {};
						llave.TRANSPORTISTA = listTablaAtrapado[i].TRANSPORTISTA;
						llave.NAME_TRANSP = listTablaAtrapado[i].NAME_TRANSP;
						a.push(llave);
					}
				}
				llave = {};
				llave.TRANSPORTISTA = "TODOS";
				llave.NAME_TRANSP = "TODOS";
				a.push(llave);
				this.getView().getModel().setProperty("/Transportista", a);
				a = [];
				for (i = 0; i < listTablaAtrapado.length; i++) {
					if (a.map(function (e) {
						return e.KUNNR;
					}).indexOf(listTablaAtrapado[i].KUNNR) === -1) {
						llave = {};
						llave.KUNNR = listTablaAtrapado[i].KUNNR;
						llave.NAME1 = listTablaAtrapado[i].NAME1;
						a.push(llave);
					}
				}
				console.log(a);
				llave = {};
				llave.KUNNR = "TODOS";
				llave.NAME1 = "TODOS";
				a.push(llave);
				this.getView().getModel().setProperty("/Clientes", a);
				var selects = [
					this.getView().byId("idComboAtrCli"),
					this.getView().byId("idComboTraCli"),
					this.getView().byId("idComboTraCli2")
				];
				jQuery.each(selects, function (i, select) {
					select.getBinding("items").refresh(true);
					select.setSelectedKey("TODOS");
				});
			},
			obtenerDatosComboBoxJabas: function () {
				var listTablaJabas = this.getView().getModel().getProperty("/listTablaJabas");
				var a = [];
				var llave = {};
				for (var i = 0; i < listTablaJabas.length; i++) {
					if (a.map(function (e) {
						return e.TRANSPORTISTA;
					}).indexOf(listTablaJabas[i].TRANSPORTISTA) === -1) {
						llave = {};
						llave.TRANSPORTISTA = listTablaJabas[i].TRANSPORTISTA;
						llave.NAME_TRANSP = listTablaJabas[i].NAME_TRANSP;
						a.push(llave);
					}
				}
				llave = {};
				llave.TRANSPORTISTA = "TODOS";
				llave.NAME_TRANSP = "TODOS";
				a.push(llave);
				this.getView().getModel().setProperty("/Transportista", a);
				a = [];
				for (i = 0; i < listTablaJabas.length; i++) {
					if (a.map(function (e) {
						return e.KUNNR;
					}).indexOf(listTablaJabas[i].KUNNR) === -1) {
						llave = {};
						llave.KUNNR = listTablaJabas[i].KUNNR;
						llave.NAME1 = listTablaJabas[i].NAME1;
						a.push(llave);
					}
				}
				console.log(a);
				llave = {};
				llave.KUNNR = "TODOS";
				llave.NAME1 = "TODOS";
				a.push(llave);
				this.getView().getModel().setProperty("/Clientes", a);
				var selects = [
					this.getView().byId("idComboJabCli"),
					this.getView().byId("idComboJabTrans")
				];
				jQuery.each(selects, function (i, select) {
					select.getBinding("items").refresh(true);
					select.setSelectedKey("TODOS");
				});
			},
			obtenerDatosComboBoxOC: function () {
				var listTablaOrdenes = this.getView().getModel().getProperty("/listTablaOrdenes");
				var a = [];
				var llave = {};
				for (var i = 0; i < listTablaOrdenes.length; i++) {
					if (a.map(function (e) {
						return e.TRANSPORTISTA;
					}).indexOf(listTablaOrdenes[i].TRANSPORTISTA) === -1) {
						llave = {};
						llave.TRANSPORTISTA = listTablaOrdenes[i].TRANSPORTISTA;
						llave.NAME_TRANSP = listTablaOrdenes[i].NAME_TRANSP;
						a.push(llave);
					}
				}
				llave = {};
				llave.TRANSPORTISTA = "TODOS";
				llave.NAME_TRANSP = "TODOS";
				a.push(llave);
				this.getView().getModel().setProperty("/Transportista", a);
				a = [];
				for (i = 0; i < listTablaOrdenes.length; i++) {
					//	a.map(function(e) { return e.CONDUCTOR; }).indexOf(listTablaOrdenes[i].CONDUCTOR);
					if (a.map(function (e) {
						return e.CONDUCTOR;
					}).indexOf(listTablaOrdenes[i].CONDUCTOR) === -1) {
						llave = {};
						llave.CONDUCTOR = listTablaOrdenes[i].CONDUCTOR;
						llave.NAME_CONDUC = listTablaOrdenes[i].NAME_CONDUC;
						a.push(llave);
					}
				}
				console.log(a);
				llave = {};
				llave.CONDUCTOR = "TODOS";
				llave.NAME_CONDUC = "TODOS";
				a.push(llave);
				this.getView().getModel().setProperty("/Conductores", a);
				a = [];
				for (i = 0; i < listTablaOrdenes.length; i++) {
					llave = {};
					llave.VEHICULO = listTablaOrdenes[i].VEHICULO;
					llave.TRANSPORTISTA = listTablaOrdenes[i].TRANSPORTISTA;
					a.push(llave);
				}
				this.getView().getModel().setProperty("/VehiculosPrevios", a);
				var selects = [
					this.getView().byId("combobox2"),
					this.getView().byId("combobox3")
				];
				jQuery.each(selects, function (i, select) {
					select.getBinding("items").refresh(true);
					select.setSelectedKey("TODOS");
					//	firstItem = select.getItems()[0];
					//	select.setSelectedItem(firstItem, true);
				});
				this.vehiculoComboOC();
			},
			obtenerDatosComboBoxOC2: function (combo1, combo2, combo3, boton, mensaje, fechaC, tabla) {
				var listTablaOrdenes = this.getView().getModel().getProperty("/listTablaBusOrdenes");
				var a = [];
				var llave = {};
				for (var i = 0; i < listTablaOrdenes.length; i++) {
					if (a.map(function (e) {
						return e.TRANSPORTISTA;
					}).indexOf(listTablaOrdenes[i].TRANSPORTISTA) === -1) {
						llave = {};
						llave.TRANSPORTISTA = listTablaOrdenes[i].TRANSPORTISTA;
						llave.NAME_TRANSP = listTablaOrdenes[i].NAME_TRANSP;
						a.push(llave);
					}
				}
				llave = {};
				llave.TRANSPORTISTA = "TODOS";
				llave.NAME_TRANSP = "TODOS";
				a.push(llave);
				this.getView().getModel().setProperty("/Transportista", a);
				a = [];
				for (i = 0; i < listTablaOrdenes.length; i++) {
					if (a.map(function (e) {
						return e.CONDUCTOR;
					}).indexOf(listTablaOrdenes[i].CONDUCTOR) === -1) {
						llave = {};
						llave.CONDUCTOR = listTablaOrdenes[i].CONDUCTOR;
						llave.NAME_CONDUC = listTablaOrdenes[i].NAME_CONDUC;
						a.push(llave);
					}
				}
				llave = {};
				llave.CONDUCTOR = "TODOS";
				llave.NAME_CONDUC = "TODOS";
				a.push(llave);
				this.getView().getModel().setProperty("/Conductores", a);
				a = [];
				for (i = 0; i < listTablaOrdenes.length; i++) {
					llave = {};
					llave.VEHICULO = listTablaOrdenes[i].VEHICULO;
					llave.TRANSPORTISTA = listTablaOrdenes[i].TRANSPORTISTA;
					a.push(llave);
				}
				this.getView().getModel().setProperty("/VehiculosPrevios", a);
				var selects = [
					this.getView().byId(combo2),
					this.getView().byId(combo3)
				];
				jQuery.each(selects, function (i, select) {
					select.getBinding("items").refresh(true);
					select.setSelectedKey("TODOS");
					//	firstItem = select.getItems()[0];
					//	select.setSelectedItem(firstItem, true);
				});
				this.vehiculoComboOC2(combo1, combo2, combo3, boton, mensaje, fechaC, tabla);
			},
			obtenerDatosComboBoxPes: function () {
				var listTablaPesadaInicial = this.getView().getModel().getProperty("/listTablaPesadaInicial");
				var a = [];
				var llave = {};
				for (var i = 0; i < listTablaPesadaInicial.length; i++) {
					if (a.map(function (e) {
						return e.KUNNR;
					}).indexOf(listTablaPesadaInicial[i].KUNNR) === -1) {
						llave = {};
						llave.KUNNR = listTablaPesadaInicial[i].KUNNR;
						llave.NAME1 = listTablaPesadaInicial[i].NAME1;
						a.push(llave);
					}
				}
				llave = {};
				llave.KUNNR = "TODOS";
				llave.NAME1 = "TODOS";
				a.push(llave);
				this.getView().getModel().setProperty("/listaCliente", a);
				a = [];
				for (i = 0; i < listTablaPesadaInicial.length; i++) {
					if (a.map(function (e) {
						return e.ID_UBI;
					}).indexOf(listTablaPesadaInicial[i].ID_UBI) === -1) {
						llave = {};
						llave.ID_UBI = listTablaPesadaInicial[i].ID_UBI;
						llave.DES_UBI = listTablaPesadaInicial[i].DES_UBI;
						a.push(llave);
					}
				}
				llave = {};
				llave.ID_UBI = "TODOS";
				llave.DES_UBI = "TODOS";
				a.push(llave);
				this.getView().getModel().setProperty("/listaUbicacion", a);
				var selects = [
					this.getView().byId("idClienteCombo"),
					this.getView().byId("idUbicacionCombo")
				];
				jQuery.each(selects, function (i, select) {
					select.getBinding("items").refresh(true);
					select.setSelectedKey("TODOS");
				});
			},
			obtenerDatosComboBoxLavado: function () {
				var listTablaLavado = this.getView().getModel().getProperty("/listTablaLavado");
				var a = [];
				var llave = {};
				for (var i = 0; i < listTablaLavado.length; i++) {
					if (a.map(function (e) {
						return e.KUNNR;
					}).indexOf(listTablaLavado[i].KUNNR) === -1) {
						llave = {};
						llave.KUNNR = listTablaLavado[i].KUNNR;
						llave.NAME1 = listTablaLavado[i].NAME1;
						a.push(llave);
					}
				}
				llave = {};
				llave.KUNNR = "TODOS";
				llave.NAME1 = "TODOS";
				a.push(llave);
				this.getView().getModel().setProperty("/listaCliente", a);
				a = [];
				for (i = 0; i < listTablaLavado.length; i++) {
					if (a.map(function (e) {
						return e.ID_UBI;
					}).indexOf(listTablaLavado[i].ID_UBI) === -1) {
						llave = {};
						llave.ID_UBI = listTablaLavado[i].ID_UBI;
						llave.DES_UBI = listTablaLavado[i].DES_UBI;
						a.push(llave);
					}
				}
				llave = {};
				llave.ID_UBI = "TODOS";
				llave.DES_UBI = "TODOS";
				a.push(llave);
				this.getView().getModel().setProperty("/listaUbicacion", a);
				var selects = [
					this.getView().byId("idComboUbicacionLav1"),
					this.getView().byId("idComboClienteLav1")
				];
				jQuery.each(selects, function (i, select) {
					select.getBinding("items").refresh(true);
					select.setSelectedKey("TODOS");
				});
			},
			vehiculoComboOC: function () {
				var transportista = this.getView().byId("combobox2").getSelectedItem().getKey();
				var a = [];
				var llave = {};
				if (transportista === "TODOS") {
					llave = {};
					llave.VEHICULO = "TODOS";
					a.push(llave);
					this.getView().getModel().setProperty("/Vehiculos", a);
				} else {
					var listTablaOrdenes = [];
					var VehiculosPrevios = this.getView().getModel().getProperty("/VehiculosPrevios");
					for (var h = 0; h < VehiculosPrevios.length; h++) {
						llave = {};
						if (VehiculosPrevios[h].TRANSPORTISTA === transportista) {
							llave.VEHICULO = VehiculosPrevios[h].VEHICULO;
							listTablaOrdenes.push(llave);
						}
					}

					for (var i = 0; i < listTablaOrdenes.length; i++) {
						if (a.map(function (e) {
							return e.VEHICULO;
						}).indexOf(listTablaOrdenes[i].VEHICULO) === -1) {
							llave = {};
							llave.VEHICULO = listTablaOrdenes[i].VEHICULO;
							a.push(llave);
						}
					}
					this.getView().getModel().setProperty("/Vehiculos", a);
				}
				var select = this.getView().byId("combobox1");
				select.getBinding("items").refresh(true);
				var firstItem = select.getItems()[0];
				select.setSelectedItem(firstItem, true);
			},
			vehiculoComboOC2: function (combo1, combo2, combo3, boton, mensaje, fechaC, tabla) {
				var transportista = this.getView().byId(combo2).getSelectedItem().getKey();
				var a = [];
				var llave = {};
				if (transportista === "TODOS") {
					llave = {};
					llave.VEHICULO = "TODOS";
					a.push(llave);
					this.getView().getModel().setProperty("/Vehiculos", a);
				} else {
					var listTablaOrdenes = [];
					var VehiculosPrevios = this.getView().getModel().getProperty("/VehiculosPrevios");
					for (var h = 0; h < VehiculosPrevios.length; h++) {
						llave = {};
						if (VehiculosPrevios[h].TRANSPORTISTA === transportista) {
							llave.VEHICULO = VehiculosPrevios[h].VEHICULO;
							listTablaOrdenes.push(llave);
						}
					}

					for (var i = 0; i < listTablaOrdenes.length; i++) {
						if (a.map(function (e) {
							return e.VEHICULO;
						}).indexOf(listTablaOrdenes[i].VEHICULO) === -1) {
							llave = {};
							llave.VEHICULO = listTablaOrdenes[i].VEHICULO;
							a.push(llave);
						}
					}
					this.getView().getModel().setProperty("/Vehiculos", a);
				}
				var select = this.getView().byId(combo1);
				select.getBinding("items").refresh(true);
				var firstItem = select.getItems()[0];
				select.setSelectedItem(firstItem, true);
			},
			generarMensajeErrorPRUEBA: function (objeto) {
				console.log(objeto);
				var mensaje = true;
				var MESSAGE = "";
				var oThis = this;
				var realizarLogOff = false;
				var realizar = false;
				// if (objeto !== "Defecto") {
				// 	
				// 	try {
				// 		MESSAGE = objeto.contenido.responseText;
				// 		if (MESSAGE.includes("HTTP Status 503")) {
				// 			realizar = false;
				// 		}
				// 	} catch (err) {
				// 		realizar = true;
				// 	}
				// 	if (realizar) {
				// 		try {
				// 			MESSAGE = objeto.contenido.responseText;
				// 			MESSAGE = JSON.parse(MESSAGE);
				// 			MESSAGE = MESSAGE.ITAB[0].MESSAGE;
				// 		} catch (err) {
				// 			MESSAGE = "";
				// 		}
				// 		try {
				// 			if (MESSAGE === null || MESSAGE === undefined || MESSAGE === "") {
				// 				MESSAGE = objeto.responseJSON.ITAB[0].MESSAGE;
				// 				if (MESSAGE === null || MESSAGE === undefined || MESSAGE === "") {
				// 					MESSAGE = "No se pudo efectuar el procedimiento seleccionado. ";
				// 				} else {
				// 					mensaje = true;
				// 				}
				// 			}
				// 		} catch (err) {
				// 			MESSAGE = "No se pudo realizar la operación solicitada. ";
				// 			mensaje = false;
				// 		}
				// 	}
				// } else {
				// 	MESSAGE = "No se pudo realizar la operación solicitada. ";
				// }
				var boton;
				var icono;
				//var MESSAGE = "eweqweqweqwe HTTP Status 503 31313121321";
				if (MESSAGE.includes("HTTP Status 503") && !realizar) {
					boton = "Reiniciar";
					icono = "sap-icon://refresh";
					MESSAGE = "HTTP Status 503 | TimeOut: Se ha desconectado de SAP. Reinicie de nuevo la página para volver a conectarse";
					realizarLogOff = true;
				} else {
					boton = "Aceptar";
					icono = "sap-icon://accept";
				}
				if (mensaje) {
					var dialog2 = new sap.m.Dialog({
						draggable: true,
						resizable: true,
						horizontalScrolling: true,
						title: 'Error',
						type: 'Message',
						contentWidth: "200px",
						content: [
							// new sap.m.Toolbar({
							// 	height: "auto",
							// 	content: [new sap.m.Label({
							// 		design: "Bold",
							// 		text: "Error a la hora de efectuar la obtención de datos. "
							// 	})]
							// }), 
							new sap.m.Toolbar({
								height: "auto",
								content: [
									new sap.m.Label({
										text: MESSAGE.toString(),
										wrapping: true
									})
								]

							})
						],
						beginButton: new sap.m.Button({
							text: boton,
							icon: icono,
							press: function () {
								if (realizarLogOff) {
									this.logoff();
									dialog2.close();
								} else {
									dialog2.close();
								}
							}.bind(this)
						}),
						afterClose: function () {
							if (MESSAGE.includes("HTTP Status 503")) {
								// var myLocation = location;
								// myLocation.reload();
								dialog2.destroy();
							} else {
								dialog2.destroy();
							}
						}
					});
					setTimeout(function () {
						dialog2.open();
					}, 500);

				} else {
					var dialog2 = new sap.m.Dialog({
						draggable: true,
						resizable: true,
						horizontalScrolling: true,
						title: 'Error',
						type: 'Message',
						state: 'Error',
						content: new sap.m.Text({
							text: MESSAGE + "."
						}),
						beginButton: new sap.m.Button({
							text: 'Aceptar',
							press: function () {
								dialog2.close();
							}.bind(this)
						}),
						afterClose: function () {
							dialog2.destroy();
						}
					});
					setTimeout(function () {
						dialog2.open();
					}, 500);
				}
			},
			generarMensajeError2: function (objeto) {
				console.log(objeto);
				var mensaje = false;
				var MESSAGE = "";
				var oThis = this;
				var realizarLogOff = false;
				if (objeto !== "Defecto") {
					var realizar = true;
					try {
						MESSAGE = objeto.contenido.responseText;
						if (MESSAGE.includes("HTTP Status 503")) {
							realizar = false;
						}
					} catch (err) {
						realizar = true;
					}
					if (realizar) {
						try {
							MESSAGE = objeto.contenido.responseText;
							MESSAGE = JSON.parse(MESSAGE);
							MESSAGE = MESSAGE.ITAB[0].MESSAGE;
						} catch (err) {
							MESSAGE = "";
						}
						try {
							if (MESSAGE === null || MESSAGE === undefined || MESSAGE === "") {
								MESSAGE = objeto.responseJSON.ITAB[0].MESSAGE;
								if (MESSAGE === null || MESSAGE === undefined || MESSAGE === "") {
									MESSAGE = "No se pudo efectuar el procedimiento seleccionado. ";
								} else {
									mensaje = true;
								}
							}
						} catch (err) {
							MESSAGE = "No se pudo realizar la operación solicitada. ";
							mensaje = false;
						}
					}
				} else {
					MESSAGE = "No se pudo realizar la operación solicitada. ";
				}
				try {
					console.log("TRY CATCH");
					var MESSAG2E = objeto.contenido;
					console.log(MESSAG2E);
					if (MESSAG2E.includes("This request requires HTTP authentication")) {
						realizar = false;
						console.log("ENTREO");
						MESSAGE = "This request requires HTTP authentication";
					}
				} catch (err) {
					console.log(err);
					// MESSAGE = "No se pudo realizar la operación solicitada. ";
					// 	mensaje = false;
				}

				var boton;
				var icono;
				if (MESSAGE.includes("HTTP Status 503") && !realizar) {
					boton = "Reiniciar";
					icono = "sap-icon://refresh";
					MESSAGE = "HTTP Status 503 | TimeOut: Se ha desconectado de SAP. Reinicie de nuevo la página para volver a conectarse";
					realizarLogOff = true;
					mensaje = true;
				} else if (MESSAGE.includes("This request requires HTTP authentication") && !realizar) {
					boton = "Reiniciar";
					icono = "sap-icon://refresh";
					MESSAGE = "Se ha desconectado de SAP. Reinicie de nuevo la página para volver a conectarse";
					realizarLogOff = true;
					mensaje = true;
				} else {
					boton = "Aceptar";
					icono = "sap-icon://accept";
				}
				if (mensaje) {
					var dialog2 = new sap.m.Dialog({
						draggable: true,
						resizable: true,
						horizontalScrolling: true,
						title: 'Error',
						type: 'Message',
						contentWidth: "200px",
						content: [
							// new sap.m.Toolbar({
							// 	height: "auto",
							// 	content: [new sap.m.Label({
							// 		design: "Bold",
							// 		text: "Error a la hora de efectuar la obtención de datos. "
							// 	})]
							// }),
							new sap.m.Toolbar({
								height: "auto",
								content: [
									new sap.m.Label({
										text: MESSAGE.toString(),
										wrapping: true
									})
								]

							})
						],
						beginButton: new sap.m.Button({
							text: boton,
							icon: icono,
							press: function () {
								if (realizarLogOff) {
									//this.logoff();
									window.location.href = 'https://sistemadegestiondedespacho230-ne4351292.dispatcher.br1.hana.ondemand.com/?hc_reset';
									dialog2.close();
								} else {
									dialog2.close();
								}
							}.bind(this)
						}),
						afterClose: function () {
							if (MESSAGE.includes("HTTP Status 503")) {
								// var myLocation = location;
								// myLocation.reload();
								dialog2.destroy();
							} else {
								dialog2.destroy();
							}
						}
					});
					setTimeout(function () {
						dialog2.open();
					}, 500);

				} else {
					var dialog2 = new sap.m.Dialog({
						draggable: true,
						resizable: true,
						horizontalScrolling: true,
						title: 'Error',
						type: 'Message',
						state: 'Error',
						content: new sap.m.Text({
							text: MESSAGE + "."
						}),
						beginButton: new sap.m.Button({
							text: 'Aceptar',
							press: function () {
								dialog2.close();
							}.bind(this)
						}),
						afterClose: function () {
							dialog2.destroy();
						}
					});
					setTimeout(function () {
						dialog2.open();
					}, 500);
				}
			},
			generarMensajeErrorToast: function (objeto) {
				var mensaje = false;
				var MESSAGE = "";
				var oThis = this;
				if (objeto !== "Defecto") {
					try {
						MESSAGE = objeto.contenido.responseText;
						MESSAGE = JSON.parse(MESSAGE);
						MESSAGE = MESSAGE.ITAB[0].MESSAGE;
					} catch (err) {
						MESSAGE = "";
					}
					try {
						if (MESSAGE === null || MESSAGE === undefined || MESSAGE === "") {
							MESSAGE = objeto.responseJSON.ITAB[0].MESSAGE;
							if (MESSAGE === null || MESSAGE === undefined || MESSAGE === "") {
								MESSAGE = "No se pudo realizar la operación solicitada. ";
							} else {
								mensaje = true;
							}
						}
					} catch (err) {
						MESSAGE = "No se pudo realizar la operación solicitada. ";
						mensaje = false;
					}
				} else {
					MESSAGE = "No se pudo realizar la operación solicitada. ";
				}
				var boton;
				var icono;
				if (MESSAGE.includes("HTTP Status 503")) {
					boton = "Reiniciar";
					icono = "sap-icon://refresh";
				} else {
					boton = "Aceptar";
					icono = "sap-icon://accept";
				}
				if (mensaje) {
					sap.m.MessageToast.show(MESSAGE + "");
				} else {
					sap.m.MessageToast.show(MESSAGE + "");

				}
			},
			generarMensajeError: function (model, path, mensaje) {
				var MESSAGE = model.getProperty(path + "");
				console.log(MESSAGE);
				if (MESSAGE === null || MESSAGE === undefined || MESSAGE === "") {
					MESSAGE = mensaje;
				}
				var dialog2 = new sap.m.Dialog({
					title: 'Error',
					type: 'Message',
					state: 'Error',
					content: new sap.m.Text({
						text: MESSAGE + "."
					}),
					beginButton: new sap.m.Button({
						text: 'Aceptar',
						press: function () {
							dialog2.close();
						}.bind(this)
					}),
					afterClose: function () {
						dialog2.destroy();
					}
				});
				dialog2.open();

			},
			funcionAjax: function (path) {
				var objeto = {};
				objeto.estado = "Alerta";
				objeto.contenido = [];
				// this.reset();
				$.ajax(path, {
					type: 'GET',
					async: false,
					beforeSend: function (xhr) {
						xhr.setRequestHeader("X-CSRF-Token", "Fetch");
					},
					success: function (response) {
						console.log(response);
						try {
							var cont = response.ITAB.length;
							if (cont !== 0) {
								objeto.estado = "Exito";
								objeto.contenido = response;
								return objeto;
							} else {
								objeto.estado = "Alerta";
								objeto.contenido = [];
								return objeto;
							}
						} catch (err) {
							console.log("CACTH");
							console.log(err);
							// 			console.log(new XMLSerializer().serializeToString(err));
							// var MESSAG2E = new XMLSerializer().serializeToString(err);
							// console.log(MESSAG2E);
							objeto.estado = "Alerta";
							objeto.contenido = response;
							return objeto;
						}
					}.bind(this),
					error: function (response) {
						objeto.estado = "Error";
						objeto.contenido = response;
						console.log(objeto);
						return objeto;

					}.bind(this)
				});
				return objeto;
			},
			booleanFormato: function (str) {
				if (str === "false") {
					return false;
				} else {
					return true;
				}
			},
			generarMensaje: function (evt, mensaje, estado, titulo, metodo) {
				var objeto = evt.getSource().getBindingContext().getObject();
				var confirmado = this.getView().getModel().getProperty("/mensajeConfirmación");
				if (!confirmado) {
					var dialogMensaje = new sap.m.Dialog({
						draggable: true,
						resizable: true,
						contentWidth: "370px",
						title: titulo,
						content: [
							new sap.m.Label({
								text: mensaje,
								// design: "Bold",
								wrapping: true,
								width: "100%"
							}),
							new sap.m.CheckBox({
								visible: false,
								id: "idCheckBox",
								valueState: "Warning",
								selected: confirmado,
								text: "No permitir que esta página cree más mensajes."
							})
						],
						state: estado,
						type: "Message",
						beginButton: new sap.m.Button({
							press: function () {
								dialogMensaje.close();
								var check = sap.ui.getCore().byId("idCheckBox").getSelected();
								this.getView().getModel().setProperty("/mensajeConfirmación", check);
								if (metodo === "eliminar") {
									this.btnEliminarOI(objeto);
								} else if (metodo === "eliminarP") {
									this.btnEliminarPesada(objeto);
								} else if (metodo === "eliminarAtrDet") {
									this.btnEliminarAtrapadoDetalle(objeto);
								} else if (metodo === "eliminarJabaDet") {
									this.btnEliminarJabaoDetalle(objeto);
								} else if (metodo === "eliminarJabaGr") {
									this.btnEliminarJabaGranja(objeto);
								} else if (metodo === "eliminarAtrapadoGr") {
									this.btnEliminarAtrapadoGranja(objeto);
								} else if (metodo === "eliminarL") {
									this.btnEliminarLavado(objeto);
								} else if (metodo === "eliminarAtr") {
									this.btnEliminarAtrapado(objeto);
								} else if (metodo === "eliminarJaba") {
									this.btnEliminarPesadaJaba(objeto);
								} else if (metodo === "eliminarPuerto") {
									this.btnEliminarPesadoAtrapado(objeto);
								} else if (metodo === "eliminarOIOrig") {
									this.btnEliminarOIOrigen(objeto);
								} else if (metodo === "eliminarOIDest") {
									this.btnEliminarOIDestino(objeto);
								}

							}.bind(this),
							text: "Aceptar"
						}),
						endButton: new sap.m.Button({
							press: function () {
								dialogMensaje.close();
							}.bind(this),
							text: "Cancelar"
						}),
						afterClose: function () {
							dialogMensaje.destroy();
						},

						verticalScrolling: false
					});
					dialogMensaje.open();

				} else {
					if (metodo === "eliminar") {
						this.btnEliminarOI(objeto);
					} else if (metodo === "eliminarP") {
						this.btnEliminarPesada(objeto);
					} else if (metodo === "eliminarAtrDet") {
						this.btnEliminarAtrapadoDetalle(objeto);
					} else if (metodo === "eliminarJabaDet") {
						this.btnEliminarJabaoDetalle(objeto);
					} else if (metodo === "eliminarJabaGr") {
						this.btnEliminarJabaGranja(objeto);
					} else if (metodo === "eliminarAtrapadoGr") {
						this.btnEliminarAtrapadoGranja(objeto);
					} else if (metodo === "eliminarL") {
						this.btnEliminarLavado(objeto);
					} else if (metodo === "eliminarAtr") {
						this.btnEliminarAtrapado(objeto);
					} else if (metodo === "eliminarJaba") {
						this.btnEliminarPesadaJaba(objeto);
					} else if (metodo === "eliminarPuerto") {
						this.btnEliminarPesadoAtrapado(objeto);
					} else if (metodo === "eliminarOIOrig") {
						this.btnEliminarOIOrigen(objeto);
					} else if (metodo === "eliminarOIDest") {
						this.btnEliminarOIDestino(objeto);
					}
				}
			},
			btnEliminarOI: function (objeto) {
				this.getView().setBusy(true);
				var model = this.getView().getModel();
				var ITAB = [];
				ITAB.push(objeto);
				ITAB = JSON.stringify(ITAB);
				var texto = "/DEV/sap/bc/zsd_sist_desp/ORDINBO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
					null + "/" +
					null + "/" + null;
				$.ajax(texto, {
					type: 'GET',
					async: false,
					beforeSend: function (xhr) {
						xhr.setRequestHeader("X-CSRF-Token", "Fetch");
					},
					complete: function (xhr) {
						var token = xhr.getResponseHeader("X-CSRF-Token");
						$.ajax(texto, {
							type: 'POST',
							data: ITAB,
							beforeSend: function (xhr) {
								xhr.setRequestHeader('X-CSRF-Token', token);

							},
							success: function (response) {
								try {
									var llave = {};
									var vector = [];
									for (var r = 0; r < response.ITAB.length; r++) {
										llave = {};
										if (response.ITAB[r].MSGTYP === "S") {
											llave.type = "Success";
											llave.title = "Mensaje de éxito";
										} else if (response.ITAB[r].MSGTYP === "W") {
											llave.type = "Warning";
											llave.title = "Mensaje de alerta";
										} else {
											llave.type = "Error";
											llave.title = "Mensaje de error";
										}
										llave.id = response.ITAB[r].ID;
										llave.subtitle = response.ITAB[r].MSG;
										vector.push(llave);
									}
									model.setProperty("/ERRORES2", vector);
									sap.ui.core.BusyIndicator.hide();
									this.handleMessageViewPress();
								} catch (err) {
									console.log(err);
									var dialog2 = new sap.m.Dialog({
										title: 'Éxito',
										type: 'Message',
										state: 'Success',
										content: new sap.m.Text({
											text: "Se realizó la eliminación de la Orden de Ingreso (" + objeto.ID + ") con éxito."
										}),
										beginButton: new sap.m.Button({
											text: 'Aceptar',
											press: function () {
												this.getView().byId("idTableAtrapadoAgregar").getBinding("rows").refresh(true);
												//this.busqueda(true);
												dialog2.close();
											}.bind(this)
										}),
										afterClose: function () {
											dialog2.destroy();
										}
									});
									dialog2.open();
								}
								this.getView().setBusy(false);
							}.bind(this),
							error: function (response) {
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
							}.bind(this)
						});
					}.bind(this),
					success: function (response) { },
					error: function (response) {
						this.getView().setBusy(false);
					}.bind(this)
				});
			},
			btnEliminarPesadoAtrapado: function (objeto) {
				this.getView().setBusy(true);
				var model = this.getView().getModel();
				var ITAB = [];
				ITAB.push(objeto);
				ITAB = JSON.stringify(ITAB);
				var texto = "/DEV/sap/bc/zsd_sist_desp/PESPUBO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + objeto.ID + "/" + null +
					"/" + null +
					"/" + null + "/" + null;
				$.ajax(texto, {
					type: 'GET',
					async: false,
					beforeSend: function (xhr) {
						xhr.setRequestHeader("X-CSRF-Token", "Fetch");
					},
					complete: function (xhr) {
						var token = xhr.getResponseHeader("X-CSRF-Token");
						$.ajax(texto, {
							type: 'POST',
							data: ITAB,
							beforeSend: function (xhr) {
								xhr.setRequestHeader('X-CSRF-Token', token);

							},
							success: function (response) {
								console.log(response);
								try {
									var llave = {};
									var vector = [];
									for (var r = 0; r < response.ITAB.length; r++) {
										llave = {};
										if (response.ITAB[r].MSGTYP === "S") {
											llave.type = "Success";
											llave.title = "Mensaje de éxito";
										} else if (response.ITAB[r].MSGTYP === "W") {
											llave.type = "Warning";
											llave.title = "Mensaje de alerta";
										} else {
											llave.type = "Error";
											llave.title = "Mensaje de error";
										}
										llave.id = response.ITAB[r].ID;
										llave.subtitle = response.ITAB[r].MSG;
										vector.push(llave);
									}
									model.setProperty("/ERRORES2", vector);
									sap.ui.core.BusyIndicator.hide();
									this.handleMessageViewPress("PUERTOE");
								} catch (err) {
									console.log(err);
									var dialog2 = new sap.m.Dialog({
										title: 'Éxito',
										type: 'Message',
										state: 'Success',
										content: new sap.m.Text({
											text: "Se realizó la eliminación del Pesado en puerto con éxito."
										}),
										beginButton: new sap.m.Button({
											text: 'Aceptar',
											press: function () {
												this.pressGo("detailPesadoPuerto");
												//this.busqueda(true);
												dialog2.close();
											}.bind(this)
										}),
										afterClose: function () {
											dialog2.destroy();
										}
									});
									dialog2.open();
								}
								this.getView().setBusy(false);
							}.bind(this),
							error: function (response) {
								console.log(response);
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
							}.bind(this)
						});
					}.bind(this),
					success: function (response) { },
					error: function (response) {
						this.getView().setBusy(false);
					}.bind(this)
				});
			},
			btnEliminarAtrapado: function (objeto) {
				this.getView().setBusy(true);
				var model = this.getView().getModel();
				var ITAB = [];
				ITAB.push(objeto);
				ITAB = JSON.stringify(ITAB);
				var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVBO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + objeto.ID + "/" + null +
					"/" + null +
					"/" + null + "/" + null;
				$.ajax(texto, {
					type: 'GET',
					async: false,
					beforeSend: function (xhr) {
						xhr.setRequestHeader("X-CSRF-Token", "Fetch");
					},
					complete: function (xhr) {
						var token = xhr.getResponseHeader("X-CSRF-Token");
						$.ajax(texto, {
							type: 'POST',
							data: ITAB,
							beforeSend: function (xhr) {
								xhr.setRequestHeader('X-CSRF-Token', token);

							},
							success: function (response) {
								console.log(response);
								try {
									var llave = {};
									var vector = [];
									for (var r = 0; r < response.ITAB.length; r++) {
										llave = {};
										if (response.ITAB[r].MSGTYP === "S") {
											llave.type = "Success";
											llave.title = "Mensaje de éxito";
										} else if (response.ITAB[r].MSGTYP === "W") {
											llave.type = "Warning";
											llave.title = "Mensaje de alerta";
										} else {
											llave.type = "Error";
											llave.title = "Mensaje de error";
										}
										llave.id = response.ITAB[r].ID;
										llave.subtitle = response.ITAB[r].MSG;
										vector.push(llave);
									}
									model.setProperty("/ERRORES2", vector);
									sap.ui.core.BusyIndicator.hide();
									this.handleMessageViewPress("ATRAPADO");
								} catch (err) {
									console.log(err);
									var dialog2 = new sap.m.Dialog({
										title: 'Éxito',
										type: 'Message',
										state: 'Success',
										content: new sap.m.Text({
											text: "Se realizó la eliminación del Atrapado con éxito."
										}),
										beginButton: new sap.m.Button({
											text: 'Aceptar',
											press: function () {
												this.pressGo("detailAtrapado");
												//this.busqueda(true);
												dialog2.close();
											}.bind(this)
										}),
										afterClose: function () {
											dialog2.destroy();
										}
									});
									dialog2.open();
								}
								this.getView().setBusy(false);
							}.bind(this),
							error: function (response) {
								console.log(response);
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
							}.bind(this)
						});
					}.bind(this),
					success: function (response) { },
					error: function (response) {
						this.getView().setBusy(false);
					}.bind(this)
				});
			},
			btnEliminarPesadaJaba: function (objeto) {
				this.getView().setBusy(true);
				var model = this.getView().getModel();
				// var ITAB = [];
				// ITAB.push(objeto);
				// ITAB = JSON.stringify(ITAB);
				var idint = parseInt(objeto.ID);
				// var idint = objeto.ID;
				var texto = "/DEV/sap/bc/zsd_sist_desp/PESJABO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + idint + "/" + null + "/" +
					null +
					"/" + null + "/" + null;
				$.ajax(texto, {
					type: 'GET',
					async: false,
					beforeSend: function (xhr) {
						xhr.setRequestHeader("X-CSRF-Token", "Fetch");
					},
					complete: function (xhr) {
						var token = xhr.getResponseHeader("X-CSRF-Token");
						$.ajax(texto, {
							type: 'POST',
							// data: ITAB,
							beforeSend: function (xhr) {
								xhr.setRequestHeader('X-CSRF-Token', token);

							},
							success: function (response) {
								console.log(response);
								try {
									var llave = {};
									var vector = [];
									for (var r = 0; r < response.ITAB.length; r++) {
										llave = {};
										if (response.ITAB[r].MSGTYP === "S") {
											llave.type = "Success";
											llave.title = "Mensaje de éxito";
										} else if (response.ITAB[r].MSGTYP === "W") {
											llave.type = "Warning";
											llave.title = "Mensaje de alerta";
										} else {
											llave.type = "Error";
											llave.title = "Mensaje de error";
										}
										llave.id = response.ITAB[r].ID;
										llave.subtitle = response.ITAB[r].MSG;
										vector.push(llave);
									}
									model.setProperty("/ERRORES2", vector);
									sap.ui.core.BusyIndicator.hide();
									this.handleMessageViewPress("JABA");
								} catch (err) {
									console.log(err);
									var dialog2 = new sap.m.Dialog({
										title: 'Éxito',
										type: 'Message',
										state: 'Success',
										content: new sap.m.Text({
											text: "Se realizó la eliminación del Pesado por Jabas con éxito."
										}),
										beginButton: new sap.m.Button({
											text: 'Aceptar',
											press: function () {
												this.pressGo("detailJabas");
												//this.busqueda(true);
												dialog2.close();
											}.bind(this)
										}),
										afterClose: function () {
											dialog2.destroy();
										}
									});
									dialog2.open();
								}
								this.getView().setBusy(false);
							}.bind(this),
							error: function (response) {
								console.log(response);
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
							}.bind(this)
						});
					}.bind(this),
					success: function (response) { },
					error: function (response) {
						this.getView().setBusy(false);
					}.bind(this)
				});
			},
			btnEliminarPesada: function (objeto) {
				this.getView().setBusy(true);
				var model = this.getView().getModel();
				var ITAB = [];
				objeto.ti_pesada_ref = objeto.ID;
				ITAB.push(objeto);

				console.log(ITAB);
				ITAB = JSON.stringify(ITAB);
				if (this.tipoPesada === "INICIO") {
					var ID = "PESINBO";
				} else if (this.tipoPesada === "REF") {
					var ID = "PESREFCEBO";
				} else {
					var ID = "PESFIBO";
				}
				var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null +
					"/" + null + "/" +
					null + "/" + null;
				console.log(texto);
				$.ajax(texto, {
					type: 'GET',
					async: false,
					beforeSend: function (xhr) {
						xhr.setRequestHeader("X-CSRF-Token", "Fetch");
					},
					complete: function (xhr) {
						var token = xhr.getResponseHeader("X-CSRF-Token");
						$.ajax(texto, {
							type: 'POST',
							data: ITAB,
							beforeSend: function (xhr) {
								xhr.setRequestHeader('X-CSRF-Token', token);

							},
							success: function (response) {
								try {
									var llave = {};
									var vector = [];
									for (var r = 0; r < response.ITAB.length; r++) {
										llave = {};
										if (response.ITAB[r].MSGTYP === "S") {
											llave.type = "Success";
											llave.title = "Mensaje de éxito";
										} else if (response.ITAB[r].MSGTYP === "W") {
											llave.type = "Warning";
											llave.title = "Mensaje de alerta";
										} else {
											llave.type = "Error";
											llave.title = "Mensaje de error";
										}
										llave.id = response.ITAB[r].ID;
										llave.subtitle = response.ITAB[r].MSG;
										vector.push(llave);
									}
									model.setProperty("/ERRORES2", vector);
									sap.ui.core.BusyIndicator.hide();
									this.handleMessageViewPress("PESAJE2");
								} catch (err) {
									var dialog2 = new sap.m.Dialog({
										title: 'Éxito',
										type: 'Message',
										state: 'Success',
										content: new sap.m.Text({
											text: "Se realizó la eliminación del PESAJE (" + objeto.ID + ") con éxito."
										}),
										beginButton: new sap.m.Button({
											text: 'Aceptar',
											press: function () {
												this.busquedaPesadaIncial();
												dialog2.close();
											}.bind(this)
										}),
										afterClose: function () {
											dialog2.destroy();
										}
									});
									dialog2.open();
								}
								this.getView().setBusy(false);
							}.bind(this),
							error: function (response) {
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
							}.bind(this)
						});
					}.bind(this),
					success: function (response) { },
					error: function (response) {
						this.getView().setBusy(false);
					}.bind(this)
				});
			},
			btnEliminarLavado: function (objeto) {
				this.getView().setBusy(true);
				var model = this.getView().getModel();
				var ITAB = [];
				ITAB.push(objeto);
				ITAB = JSON.stringify(ITAB);
				var texto = "/DEV/sap/bc/zsd_sist_desp/LAVBO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
					null + "/" +
					null + "/" + null;
				$.ajax(texto, {
					type: 'GET',
					async: false,
					beforeSend: function (xhr) {
						xhr.setRequestHeader("X-CSRF-Token", "Fetch");
					},
					complete: function (xhr) {
						var token = xhr.getResponseHeader("X-CSRF-Token");
						$.ajax(texto, {
							type: 'POST',
							data: ITAB,
							beforeSend: function (xhr) {
								xhr.setRequestHeader('X-CSRF-Token', token);

							},
							success: function (response) {
								try {
									var llave = {};
									var vector = [];
									for (var r = 0; r < response.ITAB.length; r++) {
										llave = {};
										if (response.ITAB[r].MSGTYP === "S") {
											llave.type = "Success";
											llave.title = "Mensaje de éxito";
										} else if (response.ITAB[r].MSGTYP === "W") {
											llave.type = "Warning";
											llave.title = "Mensaje de alerta";
										} else {
											llave.type = "Error";
											llave.title = "Mensaje de error";
										}
										llave.id = response.ITAB[r].ID;
										llave.subtitle = response.ITAB[r].MSG;
										vector.push(llave);
									}
									model.setProperty("/ERRORES2", vector);
									sap.ui.core.BusyIndicator.hide();
									this.handleMessageViewPress("LAVADO2");
								} catch (err) {
									var dialog2 = new sap.m.Dialog({
										title: 'Éxito',
										type: 'Message',
										state: 'Success',
										content: new sap.m.Text({
											text: "Se realizó la eliminación del LAVADO (" + objeto.ID + ") con éxito."
										}),
										beginButton: new sap.m.Button({
											text: 'Aceptar',
											press: function () {
												this.busquedaLavado();
												dialog2.close();
											}.bind(this)
										}),
										afterClose: function () {
											dialog2.destroy();
										}
									});
									dialog2.open();
								}
								this.getView().setBusy(false);
							}.bind(this),
							error: function (response) {
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
							}.bind(this)
						});
					}.bind(this),
					success: function (response) { },
					error: function (response) {
						this.getView().setBusy(false);
					}.bind(this)
				});
			},
			formartoOrdenIngreso: function (oc) {
				if (oc !== null && oc !== undefined && oc !== "") {
					oc = parseInt(oc.toString()).toString();
					return oc;
				} else {
					return "";
				}
			},
			btnValidarOC: function () {
				var model = this.getView().getModel();
				var ordenCompra = this.getView().byId("idPesoPesado6").getValue();
				try {
					console.log("VALOC VALOC");
					var texto = "/DEV/sap/bc/zsd_sist_desp/VALOC/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + ordenCompra + "/" + null +
						"/" +
						null + "/" + null +
						"/" +
						null;
					console.log(objeto);
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						var llave = {};
						var vector = [];
						var texto = "";
						for (var i = 0; objeto.contenido.ITAB.length > i; i++) {
							llave = {}
							texto = objeto.contenido.ITAB[i].UBIC;
							texto = texto.split(" - ");
							if (texto.length === 2) {
								llave.ID_UBI = texto[0];
								llave.DESCRIPCION = texto[1];
								vector.push(llave);
							}
						}
						model.setProperty("/listaUbicacionCreacionMen", vector);
						var idComboUbicacion5Men = this.getView().byId("idComboUbicacion5Men");
						idComboUbicacion5Men.getBinding("items").refresh(true);
						var firstItem = idComboUbicacion5Men.getItems()[0];
						idComboUbicacion5Men.setSelectedItem(firstItem, true);
						var proveedor = objeto.contenido.ITAB[0].NAME;
						this.getView().byId("idProveedorOC").setValue(proveedor);
						var producto = objeto.contenido.ITAB[0].DESC;
						this.getView().byId("idProductoOC").setValue(producto);
						var ubicacion = objeto.contenido.ITAB[0].UBIC;
						console.log(ubicacion);
						this.getView().byId("idUbicacionPesPuerto").setValue(ubicacion);

						sap.m.MessageToast.show("Orden de Compra " + ordenCompra + " válida.");
						this.getView().byId("idGuardarPeso5").setEnabled(true);
					} else if (objeto.estado === "Error") {
						model.setProperty("/listaUbicacionCreacionMen", []);
						this.generarMensajeError2(objeto);
						this.getView().byId("idProveedorOC").setValue("");
						this.getView().byId("idComboUbicacion5Men").setValue("");
						this.getView().byId("idProductoOC").setValue("");
						sap.m.MessageToast.show("No se pudo validar la Orden de Compra.");
						this.getView().byId("idGuardarPeso5").setEnabled(false);
					} else {
						model.setProperty("/listaUbicacionCreacionMen", []);
						this.generarMensajeError2(objeto);
						this.getView().byId("idProveedorOC").setValue("");
						this.getView().byId("idComboUbicacion5Men").setValue("");
						this.getView().byId("idProductoOC").setValue("");
						sap.m.MessageToast.show("No se pudo validar la Orden de Compra.");
						this.getView().byId("idGuardarPeso5").setEnabled(false);
					}
				} catch (err) {
					model.setProperty("/listaUbicacionCreacionMen", []);
					this.getView().byId("idProveedorOC").setValue("");
					this.getView().byId("idComboUbicacion5Men").setValue("");
					this.getView().byId("idProductoOC").setValue("");
					sap.m.MessageToast.show("No se pudo validar la Orden de Compra.");
					this.getView().byId("idGuardarPeso5").setEnabled(false);
				}
			},
			btnValidarOC2: function () {
				var model = this.getView().getModel();
				var ordenCompra = this.getView().byId("idPesoPesado6Edit").getValue();
				try {
					console.log("VALOC VALOC");
					var texto = "/DEV/sap/bc/zsd_sist_desp/VALOC/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + ordenCompra + "/" + null +
						"/" +
						null + "/" + null +
						"/" +
						null;
					console.log(texto);
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						var llave = {};
						var vector = [];
						var texto = "";
						for (var i = 0; objeto.contenido.ITAB.length > i; i++) {
							llave = {}
							texto = objeto.contenido.ITAB[i].UBIC;
							texto = texto.split(" - ");
							if (texto.length === 2) {
								llave.ID_UBI = texto[0];
								llave.DESCRIPCION = texto[1];
								vector.push(llave);
							}
						}
						model.setProperty("/listaUbicacionCreacionMen", vector);
						var idComboUbicacion5Men = this.getView().byId("idComboUbicacion5MenEdit");
						idComboUbicacion5Men.getBinding("items").refresh(true);
						var firstItem = idComboUbicacion5Men.getItems()[0];
						idComboUbicacion5Men.setSelectedItem(firstItem, true);
						var proveedor = objeto.contenido.ITAB[0].NAME;
						this.getView().byId("idProveedorOCEdit").setValue(proveedor);
						var producto = objeto.contenido.ITAB[0].DESC;
						this.getView().byId("idProductoOCEdit").setValue(producto);
						var ubicacion = objeto.contenido.ITAB[0].UBIC;
						this.getView().byId("idUbicacionPesPuertoEdit").setValue(ubicacion);



						sap.m.MessageToast.show("Orden de Compra " + ordenCompra + " válida.");
						this.getView().byId("idGuardarPeso5Edit").setEnabled(true);
					} else if (objeto.estado === "Error") {
						model.setProperty("/listaUbicacionCreacionMen", []);
						this.getView().byId("idComboUbicacion5MenEdit").setValue("");
						this.generarMensajeError2(objeto);
						this.getView().byId("idProveedorOCEdit").setValue("");
						this.getView().byId("idProductoOCEdit").setValue("");
						sap.m.MessageToast.show("No se pudo validar la Orden de Compra.");
						this.getView().byId("idGuardarPeso5Edit").setEnabled(false);
					} else {
						model.setProperty("/listaUbicacionCreacionMen", []);
						this.getView().byId("idComboUbicacion5MenEdit").setValue("");
						this.generarMensajeError2(objeto);
						this.getView().byId("idProveedorOCEdit").setValue("");
						this.getView().byId("idProductoOCEdit").setValue("");
						sap.m.MessageToast.show("No se pudo validar la Orden de Compra.");
						this.getView().byId("idGuardarPeso5Edit").setEnabled(false);
					}
				} catch (err) {
					model.setProperty("/listaUbicacionCreacionMen", []);
					this.getView().byId("idComboUbicacion5MenEdit").setValue("");
					this.getView().byId("idProveedorOCEdit").setValue("");
					this.getView().byId("idProductoOCEdit").setValue("");
					sap.m.MessageToast.show("No se pudo validar la Orden de Compra.");
					this.getView().byId("idGuardarPeso5Edit").setEnabled(false);
				}
			},
			btnValidarOC3: function (idUbicacion) {
				var model = this.getView().getModel();
				var ordenCompra = this.getView().byId("idPesoPesado6Edit").getValue();
				try {
					console.log("VALOC VALOC");
					var texto = "/DEV/sap/bc/zsd_sist_desp/VALOC/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + ordenCompra + "/" + null +
						"/" +
						null + "/" + null +
						"/" +
						null;
					console.log(texto);
					var objeto = this.funcionAjax(texto);
					console.log(objeto);
					if (objeto.estado === "Exito") {
						var llave = {};
						var vector = [];
						var texto = "";
						for (var i = 0; objeto.contenido.ITAB.length > i; i++) {
							llave = {}
							texto = objeto.contenido.ITAB[i].UBIC;
							texto = texto.split(" - ");
							if (texto.length === 2) {
								llave.ID_UBI = texto[0];
								llave.DESCRIPCION = texto[1];
								vector.push(llave);
							}
						}
						model.setProperty("/listaUbicacionCreacionMen", vector);
						var idComboUbicacion5Men = this.getView().byId("idComboUbicacion5MenEdit");
						idComboUbicacion5Men.getBinding("items").refresh(true);
						if (idUbicacion !== null && idUbicacion !== "" && idUbicacion !== undefined) {
							idComboUbicacion5Men.setSelectedKey(idUbicacion);
							var proveedor = objeto.contenido.ITAB[0].NAME;
							this.getView().byId("idProveedorOCEdit").setValue(proveedor);
							var producto = objeto.contenido.ITAB[0].DESC;
							this.getView().byId("idProductoOCEdit").setValue(producto);
						} else {
							var firstItem = idComboUbicacion5Men.getItems()[0];
							idComboUbicacion5Men.setSelectedItem(firstItem, true);
							var proveedor = objeto.contenido.ITAB[0].NAME;
							this.getView().byId("idProveedorOCEdit").setValue(proveedor);
							var producto = objeto.contenido.ITAB[0].DESC;
							this.getView().byId("idProductoOCEdit").setValue(producto);
							var ubicacion = objeto.contenido.ITAB[0].UBIC;
							this.getView().byId("idUbicacionPesPuertoEdit").setValue(ubicacion);
						}



						sap.m.MessageToast.show("Orden de Compra " + ordenCompra + " válida.");
						this.getView().byId("idGuardarPeso5Edit").setEnabled(true);
					} else if (objeto.estado === "Error") {
						model.setProperty("/listaUbicacionCreacionMen", []);
						this.getView().byId("idComboUbicacion5MenEdit").setValue("");
						this.generarMensajeError2(objeto);
						this.getView().byId("idProveedorOCEdit").setValue("");
						this.getView().byId("idProductoOCEdit").setValue("");
						sap.m.MessageToast.show("No se pudo validar la Orden de Compra.");
						this.getView().byId("idGuardarPeso5Edit").setEnabled(false);
					} else {
						model.setProperty("/listaUbicacionCreacionMen", []);
						this.getView().byId("idComboUbicacion5MenEdit").setValue("");
						this.generarMensajeError2(objeto);
						this.getView().byId("idProveedorOCEdit").setValue("");
						this.getView().byId("idProductoOCEdit").setValue("");
						sap.m.MessageToast.show("No se pudo validar la Orden de Compra.");
						this.getView().byId("idGuardarPeso5Edit").setEnabled(false);
					}
				} catch (err) {
					model.setProperty("/listaUbicacionCreacionMen", []);
					this.getView().byId("idComboUbicacion5MenEdit").setValue("");
					this.getView().byId("idProveedorOCEdit").setValue("");
					this.getView().byId("idProductoOCEdit").setValue("");
					sap.m.MessageToast.show("No se pudo validar la Orden de Compra.");
					this.getView().byId("idGuardarPeso5Edit").setEnabled(false);
				}
			},
			btnAgregarAtrapado: function () {
				var canContinue = true;
				var mensaje = "";
				var inputs = [
					this.getView().byId("DTPATR3"),
					this.getView().byId("DTPATR4"),
				];
				var fechas2 = [
					this.getView().byId("DTPATR3"),
					this.getView().byId("DTPATR4"),
				];
				var selects = [
					this.getView().byId("idProductoAtrapado")
				];
				var galponComp = this.getView().byId("idGalponAtrapado").getEnabled();
				if (this.idSeccionSAP !== "2") {
					// inputs.push(this.getView().byId("idCantJabaMacho"));
					inputs.push(this.getView().byId("idPolloJabaMacho"));
					selects.push(this.getView().byId("idProveedorJaba2"));
					selects.push(this.getView().byId("idCorralAtrapado"));

					// inputs.push(this.getView().byId("idCantJabaHembra"));
					inputs.push(this.getView().byId("idPolloJabaHembra"));
					inputs.push(this.getView().byId("idPesoPromM"));
					inputs.push(this.getView().byId("idPesoPromH"));
					selects.push(this.getView().byId("idGalponAtrapado"));
				} else {
					inputs.push(this.getView().byId("idCantCerdos"));

					inputs.push(this.getView().byId("idPesoReferencialCerdo"));
					if (galponComp) {
						selects.push(this.getView().byId("idComboLoteMtech"));
						selects.push(this.getView().byId("idGalponAtrapado"));
					}
				}

				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
						mensaje = "Se requiere seleccionar todos los campos.";
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
						mensaje = "Se requiere seleccionar todos los campos.";
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue && this.idSeccionSAP !== "2") {
					var cantJabHembra = this.getView().byId("idCantJabaHembra").getValue();
					var cantJabMacho = this.getView().byId("idCantJabaMacho").getValue();
					var pollJabMacho = this.getView().byId("idPolloJabaMacho").getValue();
					var pollJabHembra = this.getView().byId("idPolloJabaHembra").getValue();
					if (cantJabHembra === "" || cantJabHembra === null || cantJabHembra === undefined) {
						cantJabHembra = "0";
					}
					if (cantJabMacho === "" || cantJabMacho === null || cantJabMacho === undefined) {
						cantJabMacho = "0";
					}
					if (pollJabMacho === "" || pollJabMacho === null || pollJabMacho === undefined) {
						pollJabMacho = "0";
					}
					if (pollJabHembra === "" || pollJabHembra === null || pollJabHembra === undefined) {
						pollJabHembra = "0";
					}
					cantJabHembra = parseInt(cantJabHembra.toString()).toString();
					cantJabMacho = parseInt(cantJabMacho.toString()).toString();
					pollJabHembra = parseInt(pollJabHembra.toString()).toString();
					pollJabMacho = parseInt(pollJabMacho.toString()).toString();
					if (cantJabHembra === "0" && cantJabMacho === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en las jabas machos o hembras.";
					}
					if (cantJabHembra !== "0" && pollJabHembra === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en los pollos por jabas hembras.";
					}
					if (cantJabMacho !== "0" && pollJabMacho === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en los pollos por jabas machos.";
					}
				} else if (this.idSeccionSAP === "2") {
					var pesRefCerdo = this.getView().byId("idPesoReferencialCerdo").getValue();
					var cantCerdo = this.getView().byId("idCantCerdos").getValue();
					pesRefCerdo = parseInt(pesRefCerdo.toString()).toString();
					cantCerdo = parseInt(cantCerdo.toString()).toString();
					if (pesRefCerdo === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en el peso referencial UND (KG) de cerdos.";
					} if (cantCerdo === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en la cantidad de cerdos.";
					}
				}
				if (canContinue) {
					var realizar = true;
					var model = this.getView().getModel();
					var atrapado = model.getProperty("/listTablaAtrapadoAgregado");
					var galponComp = this.getView().byId("idGalponAtrapado").getEnabled();
					// if (this.idSeccionSAP !== "2") {

					// 	var objeto = this.getView().byId("idGalponAtrapado").getSelectedItem().getBindingContext().getObject();
					// 	var objeto2 = this.getView().byId("idCorralAtrapado").getSelectedItem().getBindingContext().getObject();
					// 	var objeto3 = this.getView().byId("idProductoAtrapado").getSelectedItem().getBindingContext().getObject();
					// 	var objeto4 = this.getView().byId("idProveedorJaba2").getSelectedItem().getBindingContext().getObject();

					// 	for (var i = 0; i < atrapado.length; i++) {
					// 		if (objeto.GALPON === atrapado[i].GALPON && objeto2.CORRAL === atrapado[i].CORRAL && objeto4.LIFNR === atrapado[i].LIFNR_CAP &&
					// 			objeto3.MATNR === atrapado[i].PRODUCTO) {
					// 			realizar = false;
					// 		}
					// 	}

					// } else {
					// 	var galponComp = this.getView().byId("idGalponAtrapado").getEnabled();
					// 	var model = this.getView().getModel();
					// 	if (galponComp) {
					// 		var objeto = this.getView().byId("idGalponAtrapado").getSelectedItem().getBindingContext().getObject();
					// 		var objeto2 = this.getView().byId("idProductoAtrapado").getSelectedItem().getBindingContext().getObject();
					// 		for (var i = 0; i < atrapado.length; i++) {
					// 			if (objeto.GALPON === atrapado[i].GALPON && objeto2.MATNR === atrapado[i].PRODUCTO) {
					// 				realizar = false;
					// 			}
					// 		}
					// 	}
					// }
					if (realizar) {
						var fehca01 = this.getView().byId("DTPATR3").getDateValue();
						var fehca02 = this.getView().byId("DTPATR4").getDateValue();
						if (fehca01 > fehca02) {
							canContinue = false;
						}
						if (canContinue) {
							var detalleAtrapado = model.getProperty(this.pathAtrapado + "/DETALLE");
							var maximo = 0;
							for (var a = 0; a < detalleAtrapado.length; a++) {
								if (maximo < detalleAtrapado[a].ID) {
									maximo = detalleAtrapado[a].ID;
								}
							}
							maximo++;

							var llave = {};
							// var objeto2 = this.getView().byId("idProductoAtrapado").getSelectedItem().getBindingContext().getObject();
							llave.ID = maximo;
							var fechaInicio = this.getView().byId("DTPATR3").getValue();
							llave.PROINICIO = fechaInicio;
							var fechaInicioSplit = fechaInicio.split(" - ");

							llave.PROINICIOFEC = fechaInicioSplit[1];
							llave.PROINICIOHOUR = fechaInicioSplit[0];

							var fechaFinal = this.getView().byId("DTPATR4").getValue();
							llave.PROFINAL = fechaFinal;
							var fechaFinalSplit = fechaFinal.split(" - ");
							llave.PROFINALFEC = fechaFinalSplit[1];
							llave.PROFINALHOUR = fechaFinalSplit[0];

							if (this.idSeccionSAP !== "2") {
								llave.CANTCERDO = "";
								llave.PESO_REF = "";
								llave.CANTJABMACHO = cantJabMacho;
								llave.POLLJABMACHO = pollJabMacho;
								llave.LIFNR_CAP = this.getView().byId("idProveedorJaba2").getSelectedItem().getKey();
								llave.CANTJABHEMBRA = cantJabHembra;
								llave.CORRAL = this.getView().byId("idCorralAtrapado").getSelectedItem().getKey();

								llave.POLLJABHEMBRA = pollJabHembra;
								llave.LOTE = "";
								llave.PESOPROMMACHO = this.getView().byId("idPesoPromM").getValue();
								llave.PESOPROMHEMBRA = this.getView().byId("idPesoPromH").getValue();
							} else {
								llave.CANTCERDO = this.getView().byId("idCantCerdos").getValue();
								llave.PESO_REF = this.getView().byId("idPesoReferencialCerdo").getValue();
								llave.CANTJABMACHO = "";
								llave.POLLJABMACHO = "";
								llave.LIFNR_CAP = "";
								llave.CORRAL = "";
								llave.CANTJABHEMBRA = "";
								llave.POLLJABHEMBRA = "";
								if (galponComp) {
									llave.LOTE = this.getView().byId("idComboLoteMtech").getSelectedItem().getKey();
								} else {
									llave.LOTE = "";
								}
								llave.PESOPROMMACHO = "";
								llave.PESOPROMHEMBRA = "";
							}

							// if (this.getView().byId("idLoteMtechAtrapado").getItems().length === 0) {
							// 	llave.LOTE_TXT = "";
							// 	llave.LOTE = "";
							// } else {
							// 	llave.LOTE_TXT = this.getView().byId("idLoteMtechAtrapado").getSelectedItem().getText();
							// 	llave.LOTE = this.getView().byId("idLoteMtechAtrapado").getSelectedItem().getKey();
							// }

							if (this.getView().byId("idGalponAtrapado").getItems().length === 0 || !galponComp) {
								llave.GALPON_TXT = "";
								llave.GALPON = "";
							} else {
								llave.GALPON_TXT = this.getView().byId("idGalponAtrapado").getSelectedItem().getText();
								llave.GALPON = this.getView().byId("idGalponAtrapado").getSelectedItem().getKey();
							}
							if (this.getView().byId("idProductoAtrapado").getItems().length === 0) {
								llave.PRODUCTO_TXT = "";
								llave.PRODUCTO = "";
							} else {
								llave.PRODUCTO_TXT = this.getView().byId("idProductoAtrapado").getSelectedItem().getText();
								llave.PRODUCTO = this.getView().byId("idProductoAtrapado").getSelectedItem().getKey();
							}
							console.log(llave);
							atrapado.push(llave);
							model.setProperty("/listTablaAtrapadoAgregado", atrapado);
							model.setProperty(this.pathAtrapado + "/DETALLE", atrapado);
							this.getView().byId("idTableAtrapadoAgregar").getBinding("rows").refresh(true);
							this.getView().byId("idPesoReferencialCerdo").setValue("0");
							this.getView().byId("idCantCerdos").setValue("0");
							this.getView().byId("idCantJabaMacho").setValue("0");
							//this.getView().byId("idPolloJabaMacho").setValue("0");
							this.getView().byId("idCantJabaHembra").setValue("0");
							//this.getView().byId("idPolloJabaHembra").setValue("0");
						} else {
							var dialog = new sap.m.Dialog({
								title: "Alerta",
								type: "Message",
								icon: "sap-icon://away",
								state: "Warning",
								content: new sap.m.Text({
									text: "El proceso de ingreso debe ser menor o igual al proceso de salida."

								}),
								beginButton: new sap.m.Button({
									text: "Aceptar",
									type: "Emphasized",
									press: function () {
										dialog.close();
									}
								}),
								afterClose: function () {
									dialog.destroy();
								}
							});
							this.getView().setBusy(false);
							dialog.open();
						}
					} else {
						var mensajeR = "";
						if (this.idSeccionSAP !== "2") {
							mensajeR = "No se puede agregar el mismo galpón-corral-proveedor-producto.";
						} else {
							mensajeR = "No se puede agregar el mismo galpón-producto.";
						}
						var dialog = new sap.m.Dialog({
							title: "Error",
							type: "Message",
							state: "Error",
							content: new sap.m.Text({
								text: mensajeR
							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();
									dialog.destroy();

								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});

						dialog.open();
					}

				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: mensaje

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}

			},
			btnAgregarCaptura: function () {
				var canContinue = true;
				var mensaje = "";
				var inputs = [
					this.getView().byId("DTPATR3C"),
					this.getView().byId("DTPATR4C"),
					this.getView().byId("idCantJabaCap"),
					this.getView().byId("idPesoPromMCap"),
					this.getView().byId("idPolloJabaCap")
				];
				var fechas2 = [
					this.getView().byId("DTPATR3C"),
					this.getView().byId("DTPATR4C")
				];
				var selects = [
					this.getView().byId("idProductoAtrapadoC"),
					this.getView().byId("idGalponAtrapadoC"),
					this.getView().byId("idProveedorJaba222")
				];
				var corralAtrap = this.getView().byId("idCorralAtrapadoC").getVisible();
				if (corralAtrap) {
					selects.push(this.getView().byId("idCorralAtrapadoC"));
				}

				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
						mensaje = "Se requiere ingresar todos los campos.";
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
						mensaje = "Se requiere seleccionar todos los campos.";
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue) {
					var cantJaba = this.getView().byId("idCantJabaCap").getValue();
					var pesoProm = this.getView().byId("idPesoPromMCap").getValue();
					var polloJaba = this.getView().byId("idPolloJabaCap").getValue();
					if (cantJaba === "" || cantJaba === null || cantJaba === undefined) {
						cantJaba = "0";
					}
					if (pesoProm === "" || pesoProm === null || pesoProm === undefined) {
						pesoProm = "0";
					}
					if (polloJaba === "" || polloJaba === null || polloJaba === undefined) {
						polloJaba = "0";
					}
					cantJaba = parseInt(cantJaba.toString()).toString();
					pesoProm = parseInt(pesoProm.toString()).toString();
					polloJaba = parseInt(polloJaba.toString()).toString();
					if (cantJaba === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en la cantidad de jabas.";
					}
					if (pesoProm === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en el peso pormedio (KG).";
					}
					if (polloJaba === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en los pavos por jabas.";
					}
					if (canContinue) {
						var realizar = true;
						var model = this.getView().getModel();
						var atrapado = model.getProperty("/listTablaAtrapadoAgregado");
						var galponComp = this.getView().byId("idGalponAtrapado").getEnabled();

						// }
						if (realizar) {
							var fehca01 = this.getView().byId("DTPATR3C").getDateValue();
							var fehca02 = this.getView().byId("DTPATR4C").getDateValue();
							if (fehca01 > fehca02) {
								canContinue = false;
							}
							if (canContinue) {
								var detalleAtrapado = model.getProperty(this.pathAtrapado + "/DETALLE");
								var maximo = 0;
								for (var a = 0; a < detalleAtrapado.length; a++) {
									if (maximo < detalleAtrapado[a].ID) {
										maximo = detalleAtrapado[a].ID;
									}
								}
								maximo++;

								var llave = {};
								// var objeto2 = this.getView().byId("idProductoAtrapado").getSelectedItem().getBindingContext().getObject();
								llave.ID = maximo;
								var fechaInicio = this.getView().byId("DTPATR3C").getValue();
								llave.PROINICIO = fechaInicio;
								var fechaInicioSplit = fechaInicio.split(" - ");

								llave.PROINICIOFEC = fechaInicioSplit[1];
								llave.PROINICIOHOUR = fechaInicioSplit[0];

								var fechaFinal = this.getView().byId("DTPATR4C").getValue();
								llave.PROFINAL = fechaFinal;
								var fechaFinalSplit = fechaFinal.split(" - ");
								llave.PROFINALFEC = fechaFinalSplit[1];
								llave.PROFINALHOUR = fechaFinalSplit[0];

								llave.CANTCERDO = "";
								llave.CANTJABMACHO = cantJaba;
								llave.POLLJABMACHO = polloJaba;
								llave.LIFNR_CAP = this.getView().byId("idProveedorJaba222").getSelectedItem().getKey();
								llave.CANTJABHEMBRA = "";
								if (corralAtrap) {
									llave.CORRAL = this.getView().byId("idCorralAtrapadoC").getSelectedItem().getKey();
								} else {
									llave.CORRAL = "";
								}
								llave.POLLJABHEMBRA = "";

								llave.PESOPROMMACHO = pesoProm;
								llave.PESOPROMHEMBRA = "";

								llave.GALPON_TXT = this.getView().byId("idGalponAtrapadoC").getSelectedItem().getText();
								llave.GALPON = this.getView().byId("idGalponAtrapadoC").getSelectedItem().getKey();
								llave.PRODUCTO_TXT = this.getView().byId("idProductoAtrapadoC").getSelectedItem().getText();
								llave.PRODUCTO = this.getView().byId("idProductoAtrapadoC").getSelectedItem().getKey();
								console.log(llave);
								atrapado.push(llave);
								model.setProperty("/listTablaAtrapadoAgregado", atrapado);
								model.setProperty(this.pathAtrapado + "/DETALLE", atrapado);
								this.getView().byId("idTableCapturaAgregar").getBinding("rows").refresh(true);
							} else {
								var dialog = new sap.m.Dialog({
									title: "Alerta",
									type: "Message",
									icon: "sap-icon://away",
									state: "Warning",
									content: new sap.m.Text({
										text: "El proceso de ingreso debe ser menor o igual al proceso de salida."

									}),
									beginButton: new sap.m.Button({
										text: "Aceptar",
										type: "Emphasized",
										press: function () {
											dialog.close();
										}
									}),
									afterClose: function () {
										dialog.destroy();
									}
								});
								this.getView().setBusy(false);
								dialog.open();
							}
						} else {
							var mensajeR = "";
							if (this.idSeccionSAP !== "2") {
								mensajeR = "No se puede agregar el mismo galpón-corral-proveedor-producto.";
							} else {
								mensajeR = "No se puede agregar el mismo galpón-producto.";
							}
							var dialog = new sap.m.Dialog({
								title: "Error",
								type: "Message",
								state: "Error",
								content: new sap.m.Text({
									text: mensajeR
								}),
								beginButton: new sap.m.Button({
									text: "Aceptar",
									type: "Emphasized",
									press: function () {
										dialog.close();
										dialog.destroy();

									}
								}),
								afterClose: function () {
									dialog.destroy();
								}
							});

							dialog.open();
						}

					} else {
						var dialog = new sap.m.Dialog({
							title: "Alerta",
							type: "Message",
							state: "Warning",
							content: new sap.m.Text({
								text: mensaje

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();
									dialog.destroy();

								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});

						dialog.open();
						this.getView().setBusy(false);
					}
				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: mensaje

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}
				this.getView().byId("idCantJabaCap").setValue("0");
				this.getView().byId("idPesoPromMCap").setValue("3.00");
				this.getView().byId("idPolloJabaCap").setValue("7");
			},
			btnAgregarCaptura2: function () {
				var canContinue = true;
				var mensaje = "";
				var inputs = [
					this.getView().byId("DTPATR3C2"),
					this.getView().byId("DTPATR4C2"),
					this.getView().byId("idCantJabaCap2"),
					this.getView().byId("idPesoPromMCap2"),
					this.getView().byId("idPolloJabaCap2")
				];
				var fechas2 = [
					this.getView().byId("DTPATR3C2"),
					this.getView().byId("DTPATR4C2")
				];
				var selects = [
					this.getView().byId("idProductoAtrapadoC2"),
					this.getView().byId("idGalponAtrapadoC2"),
					this.getView().byId("idProveedorJaba2222")
				];
				var corralAtrap = this.getView().byId("idCorralAtrapadoC2").getVisible();
				if (corralAtrap) {
					selects.push(this.getView().byId("idCorralAtrapadoC2"));
				}

				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
						mensaje = "Se requiere ingresar todos los campos.";
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
						mensaje = "Se requiere seleccionar todos los campos.";
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue) {
					var cantJaba = this.getView().byId("idCantJabaCap2").getValue();
					var pesoProm = this.getView().byId("idPesoPromMCap2").getValue();
					var polloJaba = this.getView().byId("idPolloJabaCap2").getValue();
					if (cantJaba === "" || cantJaba === null || cantJaba === undefined) {
						cantJaba = "0";
					}
					if (pesoProm === "" || pesoProm === null || pesoProm === undefined) {
						pesoProm = "0";
					}
					if (polloJaba === "" || polloJaba === null || polloJaba === undefined) {
						polloJaba = "0";
					}
					cantJaba = parseInt(cantJaba.toString()).toString();
					pesoProm = parseInt(pesoProm.toString()).toString();
					polloJaba = parseInt(polloJaba.toString()).toString();
					if (cantJaba === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en la cantidad de jabas.";
					}
					if (pesoProm === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en el peso pormedio (KG).";
					}
					if (polloJaba === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en los pavos por jabas.";
					}
					if (canContinue) {
						var realizar = true;
						var model = this.getView().getModel();
						var atrapado = model.getProperty("/listTablaAtrapadoAgregado");
						var galponComp = this.getView().byId("idGalponAtrapado").getEnabled();

						// }
						if (realizar) {
							var fehca01 = this.getView().byId("DTPATR3C2").getDateValue();
							var fehca02 = this.getView().byId("DTPATR4C2").getDateValue();
							if (fehca01 > fehca02) {
								canContinue = false;
							}
							if (canContinue) {
								var detalleAtrapado = model.getProperty(this.pathAtrapado + "/DETALLE");
								var maximo = 0;
								for (var a = 0; a < detalleAtrapado.length; a++) {
									if (maximo < detalleAtrapado[a].ID) {
										maximo = detalleAtrapado[a].ID;
									}
								}
								maximo++;

								var llave = {};
								// var objeto2 = this.getView().byId("idProductoAtrapado").getSelectedItem().getBindingContext().getObject();
								llave.ID = maximo;
								var fechaInicio = this.getView().byId("DTPATR3C2").getValue();
								llave.PROINICIO = fechaInicio;
								var fechaInicioSplit = fechaInicio.split(" - ");

								llave.PROINICIOFEC = fechaInicioSplit[1];
								llave.PROINICIOHOUR = fechaInicioSplit[0];

								var fechaFinal = this.getView().byId("DTPATR4C2").getValue();
								llave.PROFINAL = fechaFinal;
								var fechaFinalSplit = fechaFinal.split(" - ");
								llave.PROFINALFEC = fechaFinalSplit[1];
								llave.PROFINALHOUR = fechaFinalSplit[0];

								llave.CANTCERDO = "";
								llave.CANTJABMACHO = cantJaba;
								llave.POLLJABMACHO = polloJaba;
								llave.LIFNR_CAP = this.getView().byId("idProveedorJaba2222").getSelectedItem().getKey();
								llave.CANTJABHEMBRA = "";
								if (corralAtrap) {
									llave.CORRAL = this.getView().byId("idCorralAtrapadoC2").getSelectedItem().getKey();
								} else {
									llave.CORRAL = "";
								}
								llave.POLLJABHEMBRA = "";

								llave.PESOPROMMACHO = pesoProm;
								llave.PESOPROMHEMBRA = "";

								llave.GALPON_TXT = this.getView().byId("idGalponAtrapadoC2").getSelectedItem().getText();
								llave.GALPON = this.getView().byId("idGalponAtrapadoC2").getSelectedItem().getKey();
								llave.PRODUCTO_TXT = this.getView().byId("idProductoAtrapadoC2").getSelectedItem().getText();
								llave.PRODUCTO = this.getView().byId("idProductoAtrapadoC2").getSelectedItem().getKey();
								console.log(llave);
								atrapado.push(llave);
								model.setProperty("/listTablaAtrapadoAgregado", atrapado);
								model.setProperty(this.pathAtrapado + "/DETALLE", atrapado);
								this.getView().byId("idTableCapturaAgregar2").getBinding("rows").refresh(true);
							} else {
								var dialog = new sap.m.Dialog({
									title: "Alerta",
									type: "Message",
									icon: "sap-icon://away",
									state: "Warning",
									content: new sap.m.Text({
										text: "El proceso de ingreso debe ser menor o igual al proceso de salida."

									}),
									beginButton: new sap.m.Button({
										text: "Aceptar",
										type: "Emphasized",
										press: function () {
											dialog.close();
										}
									}),
									afterClose: function () {
										dialog.destroy();
									}
								});
								this.getView().setBusy(false);
								dialog.open();
							}
						} else {
							var mensajeR = "";
							if (this.idSeccionSAP !== "2") {
								mensajeR = "No se puede agregar el mismo galpón-corral-proveedor-producto.";
							} else {
								mensajeR = "No se puede agregar el mismo galpón-producto.";
							}
							var dialog = new sap.m.Dialog({
								title: "Error",
								type: "Message",
								state: "Error",
								content: new sap.m.Text({
									text: mensajeR
								}),
								beginButton: new sap.m.Button({
									text: "Aceptar",
									type: "Emphasized",
									press: function () {
										dialog.close();
										dialog.destroy();

									}
								}),
								afterClose: function () {
									dialog.destroy();
								}
							});

							dialog.open();
						}

					} else {
						var dialog = new sap.m.Dialog({
							title: "Alerta",
							type: "Message",
							state: "Warning",
							content: new sap.m.Text({
								text: mensaje

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();
									dialog.destroy();

								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});

						dialog.open();
						this.getView().setBusy(false);
					}
				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: mensaje

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}
				this.getView().byId("idCantJabaCap2").setValue("0");
				this.getView().byId("idPesoPromMCap2").setValue("3.00");
				this.getView().byId("idPolloJabaCap2").setValue("7");
			},
			btnAgregarAtrapado2: function () {
				var canContinue = true;
				var mensaje = "";
				var inputs = [
					this.getView().byId("DTPATR32"),
					this.getView().byId("DTPATR42")
				];
				var fechas2 = [
					this.getView().byId("DTPATR32"),
					this.getView().byId("DTPATR42")
				];
				var selects = [
					this.getView().byId("idProductoAtrapado2")
				];

				if (this.idSeccionSAP !== "2") {
					// inputs.push(this.getView().byId("idCantJabaMacho"));
					inputs.push(this.getView().byId("idPolloJabaMacho2"));
					selects.push(this.getView().byId("idCorralAtrapado2"));
					selects.push(this.getView().byId("idProveedorJaba22"));
					// inputs.push(this.getView().byId("idCantJabaHembra"));
					inputs.push(this.getView().byId("idPolloJabaHembra2"));
					inputs.push(this.getView().byId("idPesoPromM2"));
					inputs.push(this.getView().byId("idPesoPromH2"));
					selects.push(this.getView().byId("idGalponAtrapado2"));
				} else {
					inputs.push(this.getView().byId("idCantCerdos2"));
					inputs.push(this.getView().byId("idPesoReferencialCerdo2"));
					var galponComp = this.getView().byId("idGalponAtrapado2").getEnabled();
					if (galponComp) {
						selects.push(this.getView().byId("idComboLoteMtech2"));
						selects.push(this.getView().byId("idGalponAtrapado2"));
					}
				}
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
						mensaje = "Se requiere seleccionar todos los campos.";
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
						mensaje = "Se requiere seleccionar todos los campos.";
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue && this.idSeccionSAP !== "2") {
					var cantJabHembra = this.getView().byId("idCantJabaHembra2").getValue();
					var cantJabMacho = this.getView().byId("idCantJabaMacho2").getValue();
					var pollJabMacho = this.getView().byId("idPolloJabaMacho2").getValue();
					var pollJabHembra = this.getView().byId("idPolloJabaHembra2").getValue();
					if (cantJabHembra === "" || cantJabHembra === null || cantJabHembra === undefined) {
						cantJabHembra = "0";
					}
					if (cantJabMacho === "" || cantJabMacho === null || cantJabMacho === undefined) {
						cantJabMacho = "0";
					}
					if (pollJabMacho === "" || pollJabMacho === null || pollJabMacho === undefined) {
						pollJabMacho = "0";
					}
					if (pollJabHembra === "" || pollJabHembra === null || pollJabHembra === undefined) {
						pollJabHembra = "0";
					}
					cantJabHembra = parseInt(cantJabHembra.toString()).toString();
					cantJabMacho = parseInt(cantJabMacho.toString()).toString();
					pollJabHembra = parseInt(pollJabHembra.toString()).toString();
					pollJabMacho = parseInt(pollJabMacho.toString()).toString();
					if (cantJabHembra === "0" && cantJabMacho === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en las jabas machos o hembras.";
					}
					if (cantJabHembra !== "0" && pollJabHembra === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en los pollos por jabas hembras.";
					}
					if (cantJabMacho !== "0" && pollJabMacho === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en los pollos por jabas machos.";
					}
				} else if (this.idSeccionSAP === "2") {
					var pesRefCerdo = this.getView().byId("idPesoReferencialCerdo2").getValue();
					var cantCerdo = this.getView().byId("idCantCerdos2").getValue();
					pesRefCerdo = parseInt(pesRefCerdo.toString()).toString();
					cantCerdo = parseInt(cantCerdo.toString()).toString();
					if (pesRefCerdo === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en el peso referencial de cerdos.";
					} if (cantCerdo === "0") {
						canContinue = false;
						mensaje = "Se requiere ingresar algún valor en la cantidad de cerdos.";
					}
				}
				if (canContinue) {
					var realizar = true;
					var model = this.getView().getModel();
					var atrapado = model.getProperty("/listTablaAtrapadoAgregado");
					var galponComp = this.getView().byId("idGalponAtrapado2").getEnabled();
					// if (this.idSeccionSAP !== "2") {

					// 	var objeto = this.getView().byId("idGalponAtrapado2").getSelectedItem().getBindingContext().getObject();
					// 	var objeto2 = this.getView().byId("idCorralAtrapado2").getSelectedItem().getBindingContext().getObject();
					// 	var objeto3 = this.getView().byId("idProductoAtrapado2").getSelectedItem().getBindingContext().getObject();
					// 	var objeto4 = this.getView().byId("idProveedorJaba22").getSelectedItem().getBindingContext().getObject();

					// 	for (var i = 0; i < atrapado.length; i++) {
					// 		if (objeto.GALPON === atrapado[i].GALPON && objeto2.CORRAL === atrapado[i].CORRAL && objeto4.LIFNR === atrapado[i].LIFNR_CAP &&
					// 			objeto3.MATNR === atrapado[i].PRODUCTO) {
					// 			realizar = false;
					// 		}
					// 	}
					// } else {
					// 	var galponComp = this.getView().byId("idGalponAtrapado2").getEnabled();
					// 	if (galponComp) {
					// 		var model = this.getView().getModel();
					// 		var objeto = this.getView().byId("idGalponAtrapado2").getSelectedItem().getBindingContext().getObject();
					// 		var objeto2 = this.getView().byId("idProductoAtrapado2").getSelectedItem().getBindingContext().getObject();
					// 		var realizar = true;
					// 		console.log(objeto.GALPON);
					// 		console.log(objeto.MATNR);
					// 		var atrapado = model.getProperty("/listTablaAtrapadoAgregado");
					// 		for (var i = 0; i < atrapado.length; i++) {
					// 			if (objeto.GALPON === atrapado[i].GALPON && objeto2.MATNR === atrapado[i].PRODUCTO) {
					// 				realizar = false;
					// 			}
					// 		}
					// 	}
					// }
					if (realizar) {
						var fehca01 = this.getView().byId("DTPATR32").getDateValue();
						var fehca02 = this.getView().byId("DTPATR42").getDateValue();
						if (fehca01 > fehca02) {
							canContinue = false;
						}
						if (canContinue) {
							var detalleAtrapado = model.getProperty(this.pathAtrapado + "/DETALLE");
							var maximo = 0;
							for (var a = 0; a < detalleAtrapado.length; a++) {
								if (maximo < detalleAtrapado[a].ID) {
									maximo = detalleAtrapado[a].ID;
								}
							}
							maximo++;
							var llave = {};
							// var objeto2 = this.getView().byId("idProductoAtrapado").getSelectedItem().getBindingContext().getObject();
							llave.ID = maximo;
							var fechaInicio = this.getView().byId("DTPATR32").getValue();
							llave.PROINICIO = fechaInicio;
							var fechaInicioSplit = fechaInicio.split(" - ");

							llave.PROINICIOFEC = fechaInicioSplit[1];
							llave.PROINICIOHOUR = fechaInicioSplit[0];

							var fechaFinal = this.getView().byId("DTPATR42").getValue();
							llave.PROFINAL = fechaFinal;
							var fechaFinalSplit = fechaFinal.split(" - ");

							llave.PROFINALFEC = fechaFinalSplit[1];
							llave.PROFINALHOUR = fechaFinalSplit[0];

							if (this.idSeccionSAP !== "2") {
								llave.CANTCERDO = "";
								llave.PESO_REF = "";
								llave.CANTJABMACHO = cantJabMacho;
								llave.POLLJABMACHO = pollJabMacho;
								llave.LIFNR_CAP = this.getView().byId("idProveedorJaba2").getSelectedItem().getKey();
								llave.CANTJABHEMBRA = cantJabHembra;
								llave.CORRAL = this.getView().byId("idCorralAtrapado2").getSelectedItem().getKey();
								llave.POLLJABHEMBRA = pollJabHembra;
								llave.LOTE = "";
								llave.PESOPROMMACHO = this.getView().byId("idPesoPromM2").getValue();
								llave.PESOPROMHEMBRA = this.getView().byId("idPesoPromH2").getValue();
							} else {
								llave.CANTCERDO = this.getView().byId("idCantCerdos2").getValue();
								llave.CANTJABMACHO = "";
								llave.PESO_REF = this.getView().byId("idPesoReferencialCerdo2").getValue();
								llave.POLLJABMACHO = "";
								llave.CORRAL = "";
								llave.LIFNR_CAP = "";
								llave.CANTJABHEMBRA = "";
								llave.POLLJABHEMBRA = "";
								if (galponComp) {
									llave.LOTE = this.getView().byId("idComboLoteMtech2").getSelectedItem().getKey();
								} else {
									llave.LOTE = "";
								}
								llave.PESOPROMMACHO = "";
								llave.PESOPROMHEMBRA = "";
							}

							// if (this.getView().byId("idLoteMtechAtrapado").getItems().length === 0) {
							// 	llave.LOTE_TXT = "";
							// 	llave.LOTE = "";
							// } else {
							// 	llave.LOTE_TXT = this.getView().byId("idLoteMtechAtrapado").getSelectedItem().getText();
							// 	llave.LOTE = this.getView().byId("idLoteMtechAtrapado").getSelectedItem().getKey();
							// }

							if (this.getView().byId("idGalponAtrapado2").getItems().length === 0 || !galponComp) {
								llave.GALPON_TXT = "";
								llave.GALPON = "";
							} else {
								llave.GALPON_TXT = this.getView().byId("idGalponAtrapado2").getSelectedItem().getText();
								llave.GALPON = this.getView().byId("idGalponAtrapado2").getSelectedItem().getKey();
							}
							if (this.getView().byId("idProductoAtrapado2").getItems().length === 0) {
								llave.PRODUCTO_TXT = "";
								llave.PRODUCTO = "";
							} else {
								llave.PRODUCTO_TXT = this.getView().byId("idProductoAtrapado2").getSelectedItem().getText();
								llave.PRODUCTO = this.getView().byId("idProductoAtrapado2").getSelectedItem().getKey();
							}
							console.log(llave);
							atrapado.push(llave);
							model.setProperty("/listTablaAtrapadoAgregado", atrapado);
							model.setProperty(this.pathAtrapado + "/DETALLE", atrapado);
							this.getView().byId("idTableAtrapadoAgregar2").getBinding("rows").refresh(true);
							this.getView().byId("idCantCerdos2").setValue("0");
							this.getView().byId("idPesoReferencialCerdo2").setValue("0");
							this.getView().byId("idCantJabaMacho2").setValue("0");
							//this.getView().byId("idPolloJabaMacho").setValue("0");
							this.getView().byId("idCantJabaHembra2").setValue("0");
							//this.getView().byId("idPolloJabaHembra").setValue("0");
						} else {
							var dialog = new sap.m.Dialog({
								title: "Alerta",
								type: "Message",
								icon: "sap-icon://away",
								state: "Warning",
								content: new sap.m.Text({
									text: "El proceso de ingreso debe ser menor o igual al proceso de salida."

								}),
								beginButton: new sap.m.Button({
									text: "Aceptar",
									type: "Emphasized",
									press: function () {
										dialog.close();
									}
								}),
								afterClose: function () {
									dialog.destroy();
								}
							});
							this.getView().setBusy(false);
							dialog.open();
						}
					} else {
						var mensajeR = "";
						if (this.idSeccionSAP !== "2") {
							mensajeR = "No se puede agregar el mismo galpón-corral-proveedor-producto.";
						} else {
							mensajeR = "No se puede agregar el mismo galpón-producto.";
						}
						var dialog = new sap.m.Dialog({
							title: "Error",
							type: "Message",
							state: "Error",
							content: new sap.m.Text({
								text: mensajeR
							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();
									dialog.destroy();

								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});

						dialog.open();
					}

				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: mensaje

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}

			},
			dialogAgregarPesadaJaba: function (evt) {
				var oItem = evt.getSource();
				var palabra = "";
				if (this.idSeccionSAP !== "3") {
					palabra = "Pollos";
				} else {
					palabra = "Gallinas";
				}
				var objeto = oItem.getBindingContext().getObject();
				var path = oItem.getBindingContext().getPath();
				var pathGeneral = path;
				var model = this.getView().getModel();
				var llave = {};
				var promediototal = "0";
				llave = objeto;
				//	llave.RESTANTE = objeto.CANTTOTAL;
				var CONTEO = objeto.CONTEO;
				var vector = [];
				vector.push(llave);
				console.log(llave);
				model.setProperty("/pesadaJabaSeleccionada", vector);
				console.log(vector);
				var seleccionada = this.getView().getModel().getProperty("/ordeIngSeleccionadoGranja/0");
				var oLista = new sap.ui.table.Table({
					visibleRowCount: 5,
					alternateRowColors: true,
					selectionMode: "None",
					width: "52.7rem",
					rows: "{" + path + "/PESAJE}"
				});
				oLista.addColumn(new sap.ui.table.Column({
					width: "4rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Nº"
					}),
					template: new sap.m.Text({
						text: "{POS}"
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "6.5rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Acción"
					}),
					template: new sap.m.Toolbar({
						height: "auto",
						width: "100%",
						content: [
							new sap.m.Button({
								icon: "sap-icon://delete",
								press: function (evt) {
									var sPosi = 0;
									var objeto = evt.getSource().getBindingContext().getObject();
									console.log(objeto);
									var valor1 = parseInt(sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/SUMACANTJABA"));
									console.log(valor1);
									var RestaObjeto = parseInt(objeto.CANTJABA2);
									console.log(RestaObjeto);
									valor1 = valor1 - RestaObjeto;
									sap.ui.getCore().getModel().setProperty("/pesadaJabaSeleccionada/0/SUMACANTJABA", valor1);

									var idTablaPesaje = sap.ui.getCore().getModel().getProperty(path + "/PESAJE");
									var lenghtOrden = idTablaPesaje.length;
									for (var i = 0; i < lenghtOrden; i++) {
										if (idTablaPesaje[i].ID === objeto.ID) {

											idTablaPesaje.splice(i, 1);
											var slimit = lenghtOrden - 1;
											for (var j = i; j < slimit; j++) {
												sPosi = j + 1;
												sPosi = sPosi.toString();
												idTablaPesaje[j].POS = sPosi;
											}

											var valor11 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/CANTJABAS");
											var valor21 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/POLLOJABA");
											console.log(valor11);
											var valor31 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/RESTANTE");
											valor31 = valor31 + (valor11 * valor21);
											//console.log(i);

											//var valor32 = sap.ui.getCore().getModel().getProperty(path + "/PESAJE/" + i + "/TOTALPESADA");
											//	console.log(valor32);
											//valor31 = valor31 + valor32;
											sap.ui.getCore().getModel().setProperty("/pesadaJabaSeleccionada/0/RESTANTE", valor31);
											if (parseInt(valor31.toString()) === 0) {
												this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Completo");
											} else {
												this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Incompleto");
											}
											sap.ui.getCore().getModel().setProperty(path + "/PESAJE", idTablaPesaje);
											oLista.getBinding("rows").refresh(true);
											sap.m.MessageToast.show("Se eliminó el Pesaje.");
											return;
										}
									}
								}.bind(this)
							}),
							new sap.m.Button({
								icon: "sap-icon://edit",
								press: function (evt) {
									var objeto = evt.getSource().getBindingContext().getObject();
									var path = evt.getSource().getBindingContext().getPath();
									if (objeto.EDITABLE) {
										evt.getSource().setType("Default");
										model.setProperty(path + "/EDITABLE", false);
										sap.m.MessageToast.show("Editar deshabilitado.");
									} else {
										evt.getSource().setType("Emphasized");
										model.setProperty(path + "/EDITABLE", true);
										sap.m.MessageToast.show("Editar habilitado.");
									}
									oLista.getBinding("rows").refresh(true);
								}.bind(this)
							})
						]
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Peso bruto"
					}),
					template: new sap.m.Input({
						type: "Number",
						editable: "{EDITABLE}",
						value: "{VALOR}",
						change: function (evt) {
							var seleccionada = this.getView().getModel().getProperty("/ordeIngSeleccionadoGranja/0");

							var objeto = evt.getSource().getBindingContext().getObject();
							console.log(objeto);
							var path = evt.getSource().getBindingContext().getPath();
							var cantPePollo = parseInt(objeto.TOTALPESADA.toString());
							var valor = evt.getSource().getValue();
							var valorVerdadero = valor;
							var valor1 = parseInt(objeto.CANT_JABAS.toString());
							var valor2 = parseInt(objeto.UND_JABA_P.toString());
							var valor3 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/RESTANTE");
							// var valor4 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/CANTTOTAL");
							var valor5 = valor3 - (valor1 * valor2) + cantPePollo;
							var getsumajaba = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/SUMACANTJABA")
							var sumajaba = parseInt(getsumajaba, 10);
							var sumavalor1 = parseInt(valor1, 10);
							var canContinue = true;
							if (valor === "" || valor === null || valor === undefined) {
								canContinue = false;
							}
							if (valor5 >= 0) {
								if (canContinue) {
									var llave = {};
									var valor = valorVerdadero;
									valor = parseFloat(valor).toFixed(2);
									valor3 = valor3 - (valor1 * valor2) + cantPePollo;
									var TOTALPESADA = valor1 * valor2;
									sap.ui.getCore().getModel().setProperty("/pesadaJabaSeleccionada/0/RESTANTE", valor3);
									if (parseInt(valor3.toString()) === 0) {
										this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Completo");
									} else {
										this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Incompleto");
									}
									var CANT_JABAS = parseFloat(valor1).toFixed(2);
									var UND_JABA_P = parseFloat(valor2).toFixed(2);
									var pesopromjaba = parseFloat(seleccionada.PESO_PROM.toString()).toFixed(2);
									var tara = CANT_JABAS * pesopromjaba;
									var pesoNetoGeneral = valor - CANT_JABAS * pesopromjaba;
									var PESO_PROM = (pesoNetoGeneral / TOTALPESADA).toFixed(2);
									console.log(tara);
									console.log(pesopromjaba);
									sap.ui.getCore().getModel().setProperty(path + "/PESO_PROM", PESO_PROM);
									sap.ui.getCore().getModel().setProperty(path + "/VALOR2", valorVerdadero);
									sap.ui.getCore().getModel().setProperty(path + "/TOTALPESADA", TOTALPESADA);
									//oLista.getBinding("rows").refresh(true);
								} else {
									evt.getSource().setValue(objeto.VALOR2);
									sap.m.MessageToast.show("Se requiere ingresar un peso.");
								}
							} else {
								evt.getSource().setValue(objeto.VALOR2);
								sap.m.MessageToast.show("La cantidad total a pesar excede al restante.");
							}
						}.bind(this)
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "6rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Peso Prom. " + palabra
					}),
					template: new sap.m.Text({
						text: "{PESO_PROM}"
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "6rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Cant. Pe. " + palabra
					}),
					template: new sap.m.Text({
						text: "{TOTALPESADA}"
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "6rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Peso neto"
					}),
					template: new sap.m.ObjectNumber({
						textAlign: "Center"
					}).bindProperty("number", {
						parts: [{
							path: 'CANT_JABAS'
						}, {
							path: 'VALOR'
						}],
						formatter: function (valor1, valor2) {
							if (valor1 !== null && valor1 !== undefined && valor2 !== null && valor2 !== undefined) {
								var pesopromjaba = parseFloat(seleccionada.PESO_PROM.toString()).toFixed(2);
								var valor = parseFloat(valor2.toString()) - (parseFloat(valor1.toString()) * pesopromjaba);
								valor = valor.toFixed(2);
								return valor;
							} else {
								return "0";
							}

						}.bind(this)
					})

				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Cant. Jabas"
					}),
					template: new sap.m.Input({
						type: "Number",
						editable: "{EDITABLE}",
						value: "{CANT_JABAS}",
						change: function (evt) {
							var seleccionada = this.getView().getModel().getProperty("/ordeIngSeleccionadoGranja/0");

							var objeto = evt.getSource().getBindingContext().getObject();
							console.log(objeto);
							var path = evt.getSource().getBindingContext().getPath();
							var cantPePollo = parseInt(objeto.TOTALPESADA.toString());
							var valor = evt.getSource().getValue();
							var valorVerdadero = valor;
							var valor1 = parseInt(valor.toString());
							var valor2 = parseInt(objeto.UND_JABA_P.toString());
							var valor3 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/RESTANTE");
							// var valor4 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/CANTTOTAL");
							var valor5 = valor3 - (valor1 * valor2) + cantPePollo;
							var getsumajaba = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/SUMACANTJABA")
							var sumajaba = parseInt(getsumajaba, 10);
							var sumavalor1 = parseInt(valor1, 10);
							var canContinue = true;
							if (valor === "" || valor === null || valor === undefined) {
								canContinue = false;
							}
							if (valor5 >= 0) {
								if (canContinue) {
									var llave = {};
									var valor = objeto.VALOR;
									valor = parseFloat(valor).toFixed(2);
									valor3 = valor3 - (valor1 * valor2) + cantPePollo;
									var TOTALPESADA = valor1 * valor2;
									sap.ui.getCore().getModel().setProperty("/pesadaJabaSeleccionada/0/RESTANTE", valor3);
									if (parseInt(valor3.toString()) === 0) {
										this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Completo");
									} else {
										this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Incompleto");
									}
									var CANT_JABAS = parseFloat(valor1).toFixed(2);
									var UND_JABA_P = parseFloat(valor2).toFixed(2);
									var pesopromjaba = parseFloat(seleccionada.PESO_PROM.toString()).toFixed(2);
									var tara = CANT_JABAS * pesopromjaba;
									var pesoNetoGeneral = valor - CANT_JABAS * pesopromjaba;
									var PESO_PROM = (pesoNetoGeneral / TOTALPESADA).toFixed(2);
									console.log(tara);
									console.log(pesopromjaba);
									sap.ui.getCore().getModel().setProperty(path + "/PESO_PROM", PESO_PROM);
									sap.ui.getCore().getModel().setProperty(path + "/CANT_JABAS2", valorVerdadero);
									sap.ui.getCore().getModel().setProperty(path + "/TOTALPESADA", TOTALPESADA);
									//oLista.getBinding("rows").refresh(true);
								} else {
									evt.getSource().setValue(objeto.CANT_JABAS2);
									sap.m.MessageToast.show("Se requiere ingresar un peso.");
								}
							} else {
								evt.getSource().setValue(objeto.CANT_JABAS2);
								sap.m.MessageToast.show("La cantidad total a pesar excede al restante.");
							}
						}.bind(this)
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: palabra + " por Jaba"
					}),
					template: new sap.m.Input({
						type: "Number",
						editable: "{EDITABLE}",
						value: "{UND_JABA_P}",
						change: function (evt) {
							var seleccionada = this.getView().getModel().getProperty("/ordeIngSeleccionadoGranja/0");

							var objeto = evt.getSource().getBindingContext().getObject();
							console.log(objeto);
							var path = evt.getSource().getBindingContext().getPath();
							var cantPePollo = parseInt(objeto.TOTALPESADA.toString());
							var valor = evt.getSource().getValue();
							var valorVerdadero = valor;
							var valor1 = parseInt(objeto.CANT_JABAS.toString());
							var valor2 = parseInt(valor.toString());
							var valor3 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/RESTANTE");
							// var valor4 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/CANTTOTAL");
							var valor5 = valor3 - (valor1 * valor2) + cantPePollo;
							var getsumajaba = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/SUMACANTJABA")
							var sumajaba = parseInt(getsumajaba, 10);
							var sumavalor1 = parseInt(valor1, 10);
							var canContinue = true;
							if (valor === "" || valor === null || valor === undefined) {
								canContinue = false;
							}
							if (valor5 >= 0) {
								if (canContinue) {
									var llave = {};
									var valor = objeto.VALOR;
									valor = parseFloat(valor).toFixed(2);
									valor3 = valor3 - (valor1 * valor2) + cantPePollo;
									var TOTALPESADA = valor1 * valor2;
									sap.ui.getCore().getModel().setProperty("/pesadaJabaSeleccionada/0/RESTANTE", valor3);
									if (parseInt(valor3.toString()) === 0) {
										this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Completo");
									} else {
										this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Incompleto");
									}
									var CANT_JABAS = parseFloat(valor1).toFixed(2);
									var UND_JABA_P = parseFloat(valor2).toFixed(2);
									var pesopromjaba = parseFloat(seleccionada.PESO_PROM.toString()).toFixed(2);
									var tara = CANT_JABAS * pesopromjaba;
									var pesoNetoGeneral = valor - CANT_JABAS * pesopromjaba;
									PESO_PROM = (pesoNetoGeneral / TOTALPESADA).toFixed(2);
									console.log(tara);
									console.log(pesopromjaba);
									sap.ui.getCore().getModel().setProperty(path + "/PESO_PROM", PESO_PROM);
									sap.ui.getCore().getModel().setProperty(path + "/UND_JABA_P2", valorVerdadero);
									sap.ui.getCore().getModel().setProperty(path + "/TOTALPESADA", TOTALPESADA);
									//oLista.getBinding("rows").refresh(true);
								} else {
									evt.getSource().setValue(objeto.UND_JABA_P2);
									sap.m.MessageToast.show("Se requiere ingresar un peso.");
								}
							} else {
								evt.getSource().setValue(objeto.UND_JABA_P2);
								sap.m.MessageToast.show("La cantidad total a pesar excede al restante.");
							}
						}.bind(this)
					})
				}));
				var oTable = new sap.ui.table.Table({
					visibleRowCount: 1,
					alternateRowColors: true,
					selectionMode: "None",
					width: "38.2rem",
					rows: "{/pesadaJabaSeleccionada}"
				});
				oTable.addColumn(new sap.ui.table.Column({
					width: "5rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Galpón"
					}),
					template: new sap.m.Text({
						text: "{GALPON}"
					})
				}));
				oTable.addColumn(new sap.ui.table.Column({
					width: "5rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Sexo"
					}),
					template: new sap.m.Text({
						text: "{SEXO_TXT}"
					})
				}));
				oTable.addColumn(new sap.ui.table.Column({
					width: "16rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Producto"
					}),
					template: new sap.m.Text({
						text: "{PRODUCTO_TXT}"
					})
				}));
				oTable.addColumn(new sap.ui.table.Column({
					width: "12rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Granja"
					}),
					template: new sap.m.Text({
						text: "{GRANJA_TXT}"
					})
				}));
				var hbox = new sap.m.HBox({
					justifyContent: "Center",
					width: "100%"
				});
				hbox.addItem(oTable);
				var oTable2 = new sap.ui.table.Table({
					visibleRowCount: 1,
					alternateRowColors: true,
					selectionMode: "None",
					width: "38.2rem",
					rows: "{/pesadaJabaSeleccionada}"
				});
				oTable2.addColumn(new sap.ui.table.Column({
					width: "7.5rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Cant. Jabas Ave"
					}),
					template: new sap.m.Input({
						type: "Number",
						value: "{CANTJABAS}"
					})
				}));
				oTable2.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Cant. Total " + palabra
					}),
					template: new sap.m.Text({
						text: "{CANTTOTAL}"
					})
				}));
				oTable2.addColumn(new sap.ui.table.Column({
					width: "8.5rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Restante de " + palabra
					}),
					template: new sap.m.Text({
						text: "{RESTANTE}"
					})
				}));
				oTable2.addColumn(new sap.ui.table.Column({
					width: "7.2rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: palabra + " por Jaba"
					}),
					template: new sap.m.Input({
						type: "Number",
						value: "{POLLOJABA}"
					})
				}));
				oTable2.addColumn(new sap.ui.table.Column({
					width: "6.8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Cant. Pesada"
					}),
					template: new sap.m.Text({
						text: "{CANTPESAJE}"
					})
				}));
				var hbox2 = new sap.m.HBox({
					justifyContent: "Center",
					width: "100%"
				});
				hbox2.addItem(oTable2);
				var hbox3 = new sap.m.HBox({
					justifyContent: "Center",
					width: "100%"
				});
				hbox3.addItem(oLista);
				sap.ui.getCore().setModel(model);
				var oDialogSelectItems = new sap.m.Dialog("idDialogSelectItems", {

					title: "Añadir Pesaje x Galpón",
					icon: "sap-icon://activity-2",
					contentWidth: "auto",
					resizable: true,
					draggable: true,
					type: "Message",
					content: [
						hbox,
						hbox2,
						new sap.m.Label({
							width: "100%",
							text: " ",
						}),
						new sap.m.Toolbar({
							width: "100%",
							content: [
								new sap.m.Label({
									width: "33.33%",
									text: "Pesada a ingresar : ",
									textAlign: "Right",
									design: "Bold"
								}), new sap.m.Input({
									id: "idInput01",
									type: "Number",
									width: "33.33%",
									placeholder: "Ingrese peso ..."
								}),
								new sap.m.Button({
									icon: "sap-icon://add-product",
									text: "Agregar",
									press: function () {
										var seleccionada = this.getView().getModel().getProperty("/ordeIngSeleccionadoGranja/0");
										console.log(seleccionada);
										var canContinue = true;
										var input = sap.ui.getCore().byId("idInput01");

										if (!input.getValue()) {
											input.setValueState("Error");
											canContinue = false;
										} else {
											input.setValueState("None");
										}
										var texto = "/DEV/sap/bc/zsd_sist_desp/" + "PESAC" + "/" + null + "/" + null + "/" +
											null + "/" +
											null +
											"/" + null +
											"/" + null + "/" + null;
										console.log(texto);
										//var objeto = this.funcionAjax(texto);
										console.log(objeto);
										sap.ui.getCore().byId("idInput01").getValue();
										var valor1 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/CANTJABAS");
										var valor2 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/POLLOJABA");
										var valor3 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/RESTANTE");
										var valor4 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/CANTTOTAL");
										console.log(valor1);
										console.log(valor2);
										console.log(valor3);
										console.log(valor5);
										var valor5 = valor3 - (valor1 * valor2);
										var getsumajaba = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/SUMACANTJABA")
										var sumajaba = parseInt(getsumajaba, 10);
										var sumavalor1 = parseInt(valor1, 10);
										if (valor5 >= 0) {
											if (canContinue) {
												var llave = {};

												var detalleAtrapado = sap.ui.getCore().getModel().getProperty(path + "/PESAJE");
												var maximo = 0;
												for (var a = 0; a < detalleAtrapado.length; a++) {
													if (maximo < detalleAtrapado[a].ID) {
														maximo = detalleAtrapado[a].ID;
													}
												}
												maximo++;

												var sCONTEO = sap.ui.getCore().getModel().getProperty(path + "/PESAJE");
												var CONTEO = sCONTEO.length + 1;
												llave.POS = CONTEO.toString();
												var valor = sap.ui.getCore().byId("idInput01").getValue();
												llave.VALOR = parseFloat(valor).toFixed(2);
												llave.VALOR2 = parseFloat(valor).toFixed(2);
												console.log(valor1);
												valor3 = valor3 - (valor1 * valor2);
												llave.TOTALPESADA = valor1 * valor2;
												llave.ID = maximo;
												llave.EDITABLE = false;
												sap.ui.getCore().getModel().setProperty("/pesadaJabaSeleccionada/0/RESTANTE", valor3);
												if (parseInt(valor3.toString()) === 0) {
													this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Completo");
												} else {
													this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Incompleto");
												}
												llave.CANT_JABAS = parseFloat(valor1).toFixed(2);
												llave.CANT_JABAS2 = parseFloat(valor1).toFixed(2);
												llave.CANTJABA2 = valor1;
												llave.CANTJABA22 = valor1;
												llave.UND_JABA_P = parseFloat(valor2).toFixed(2);
												llave.UND_JABA_P2 = parseFloat(valor2).toFixed(2);
												var pesopromjaba = parseFloat(seleccionada.PESO_PROM.toString()).toFixed(2);
												var tara = llave.CANT_JABAS * pesopromjaba;
												// llave.PESO_PROM = ((llave.VALOR - tara) / (llave.CANT_JABAS * llave.UND_JABA_P)).toFixed(2);
												var pesoNetoGeneral = llave.VALOR - llave.CANT_JABAS * pesopromjaba;
												llave.PESO_PROM = (pesoNetoGeneral / llave.TOTALPESADA).toFixed(2);
												promediototal = llave.PESO_PROM;
												console.log(llave.CANT_JABAS);
												console.log(llave.CANTJABA2);
												console.log(llave.UND_JABA_P);
												console.log(tara);
												console.log(pesopromjaba);
												var ssCantidadP = sap.ui.getCore().getModel().getProperty(path + "/CANTPESAJE");
												var pesaje = sap.ui.getCore().getModel().getProperty(path + "/PESAJE");
												console.log(pesaje);
												pesaje.push(llave);
												sap.ui.getCore().getModel().setProperty(path + "/PESAJE", pesaje);
												sumajaba = sumajaba + sumavalor1;
												sap.ui.getCore().getModel().setProperty("/pesadaJabaSeleccionada/0/SUMACANTJABA", sumajaba);
												console.log(sumajaba);
												oLista.getBinding("rows").refresh(true);
												if (CONTEO === ssCantidadP) {
													sap.ui.getCore().getModel().setProperty(path + "/PESAJE", pesaje);
													input.setValueState("Warning");
													console.log("AQUI");
													var dialog2 = new sap.m.Dialog({
														title: "Warning",
														type: "Message",
														state: "Warning",
														content: new sap.m.Text({
															text: "Cantidad de pesadas calculadas."

														}),
														beginButton: new sap.m.Button({
															text: "Aceptar",
															type: "Emphasized",
															press: function () {
																dialog2.close();
																dialog2.destroy();

															}
														}),
														afterClose: function () {
															dialog2.destroy();
														}
													});
													dialog2.open();

												} else {
													input.setValueState("None");
												}

											} else {
												var dialog = new sap.m.Dialog({
													title: "Error",
													type: "Message",
													state: "Error",
													content: new sap.m.Text({
														text: "Se requiere ingresar un peso."

													}),
													beginButton: new sap.m.Button({
														text: "Aceptar",
														type: "Emphasized",
														press: function () {
															dialog.close();
															dialog.destroy();

														}
													}),
													afterClose: function () {
														dialog.destroy();
													}
												});

												dialog.open();
											}
										} else {
											var dialognew = new sap.m.Dialog({
												title: "Error",
												type: "Message",
												state: "Error",
												content: new sap.m.Text({
													text: "La cantidad total a pesar excede al restante."

												}),
												beginButton: new sap.m.Button({
													text: "Aceptar",
													type: "Emphasized",
													press: function () {
														dialognew.close();
														dialognew.destroy();

													}
												}),
												afterClose: function () {
													dialognew.destroy();
												}
											});

											dialognew.open();
										}

									}.bind(this)
								})

							]
						}),
						new sap.m.Label({
							width: "100%",
							text: " ",
						}),
						hbox3
					],
					endButton: new sap.m.Button({
						icon: "sap-icon://cancel",
						text: "Cerrar",
						press: function () {
							var pesaje = model.getProperty(path + "/PESAJE");
							for (var p = 0; p < pesaje.length; p++) {
								pesaje[p].EDITABLE = false;
							}
							model.setProperty(path + "/PESAJE", pesaje);
							oDialogSelectItems.close();
						}.bind(this)
					}),
					afterClose: function () {
						oDialogSelectItems.destroy();
						this.getView().byId("idTableJabaAgregar").getBinding("rows").refresh(true);
					}.bind(this),
					afterOpen: function () { }.bind(this)
				});
				oDialogSelectItems.addStyleClass("sapUiSizeCompact");
				oDialogSelectItems.open();

			},
			dialogAgregarPesadaJaba2: function (evt) {
				var oItem = evt.getSource();
				var objeto = oItem.getBindingContext().getObject();
				var path = oItem.getBindingContext().getPath();
				var palabra = "";
				if (this.idSeccionSAP !== "3") {
					palabra = "Pollos";
				} else {
					palabra = "Gallinas";
				}
				var pathGeneral = path;
				var model = this.getView().getModel();
				var llave = {};
				var promediototal = "0";
				llave = objeto;
				//	llave.RESTANTE = objeto.CANTTOTAL;
				var CONTEO = objeto.CONTEO;
				var vector = [];
				vector.push(llave);
				console.log(llave);
				model.setProperty("/pesadaJabaSeleccionada", vector);
				var seleccionada = this.getView().getModel().getProperty("/ordeIngSeleccionadoGranja/0");
				var oLista = new sap.ui.table.Table({
					visibleRowCount: 5,
					alternateRowColors: true,
					selectionMode: "None",
					width: "46.2rem",
					rows: "{" + path + "/PESAJE}"
				});
				oLista.addColumn(new sap.ui.table.Column({
					width: "4rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Nº"
					}),
					template: new sap.m.Text({
						text: "{POS}"
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Peso bruto"
					}),
					template: new sap.m.Input({
						type: "Number",
						editable: "{EDITABLE}",
						value: "{VALOR}",
						change: function (evt) {
							var seleccionada = this.getView().getModel().getProperty("/ordeIngSeleccionadoGranja/0");

							var objeto = evt.getSource().getBindingContext().getObject();
							console.log(objeto);
							var path = evt.getSource().getBindingContext().getPath();
							var cantPePollo = parseInt(objeto.TOTALPESADA.toString());
							var valor = evt.getSource().getValue();
							var valorVerdadero = valor;
							var valor1 = parseInt(objeto.CANT_JABAS.toString());
							var valor2 = parseInt(objeto.UND_JABA_P.toString());
							var valor3 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/RESTANTE");
							// var valor4 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/CANTTOTAL");
							var valor5 = valor3 - (valor1 * valor2) + cantPePollo;
							var getsumajaba = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/SUMACANTJABA")
							var sumajaba = parseInt(getsumajaba, 10);
							var sumavalor1 = parseInt(valor1, 10);
							var canContinue = true;
							if (valor === "" || valor === null || valor === undefined) {
								canContinue = false;
							}
							if (valor5 >= 0) {
								if (canContinue) {
									var llave = {};
									var valor = valorVerdadero;
									valor = parseFloat(valor).toFixed(2);
									valor3 = valor3 - (valor1 * valor2) + cantPePollo;
									var TOTALPESADA = valor1 * valor2;
									sap.ui.getCore().getModel().setProperty("/pesadaJabaSeleccionada/0/RESTANTE", valor3);
									if (parseInt(valor3.toString()) === 0) {
										this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Completo");
									} else {
										this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Incompleto");
									}
									var CANT_JABAS = parseFloat(valor1).toFixed(2);
									var UND_JABA_P = parseFloat(valor2).toFixed(2);
									var pesopromjaba = parseFloat(seleccionada.PESO_PROM.toString()).toFixed(2);
									var tara = CANT_JABAS * pesopromjaba;
									var pesoNetoGeneral = valor - CANT_JABAS * pesopromjaba;
									var PESO_PROM = (pesoNetoGeneral / TOTALPESADA).toFixed(2);
									console.log(tara);
									console.log(pesopromjaba);
									sap.ui.getCore().getModel().setProperty(path + "/PESO_PROM", PESO_PROM);
									sap.ui.getCore().getModel().setProperty(path + "/VALOR2", valorVerdadero);
									sap.ui.getCore().getModel().setProperty(path + "/TOTALPESADA", TOTALPESADA);
									//oLista.getBinding("rows").refresh(true);
								} else {
									evt.getSource().setValue(objeto.VALOR2);
									sap.m.MessageToast.show("Se requiere ingresar un peso.");
								}
							} else {
								evt.getSource().setValue(objeto.VALOR2);
								sap.m.MessageToast.show("La cantidad total a pesar excede al restante.");
							}
						}.bind(this)
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "6rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Peso Prom. " + palabra
					}),
					template: new sap.m.Text({
						text: "{PESO_PROM}"
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "6rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Cant. Pe. " + palabra
					}),
					template: new sap.m.Text({
						text: "{TOTALPESADA}"
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "6rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Peso neto"
					}),
					template: new sap.m.ObjectNumber({
						textAlign: "Center"
					}).bindProperty("number", {
						parts: [{
							path: 'CANT_JABAS'
						}, {
							path: 'VALOR'
						}],
						formatter: function (valor1, valor2) {
							if (valor1 !== null && valor1 !== undefined && valor2 !== null && valor2 !== undefined) {
								var pesopromjaba = parseFloat(seleccionada.PESO_PROM.toString()).toFixed(2);
								var valor = parseFloat(valor2.toString()) - (parseFloat(valor1.toString()) * pesopromjaba);
								valor = valor.toFixed(2);
								return valor;
							} else {
								return "0";
							}

						}.bind(this)
					})

				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Cant. Jabas"
					}),
					template: new sap.m.Input({
						type: "Number",
						editable: "{EDITABLE}",
						value: "{CANT_JABAS}",
						change: function (evt) {
							var seleccionada = this.getView().getModel().getProperty("/ordeIngSeleccionadoGranja/0");

							var objeto = evt.getSource().getBindingContext().getObject();
							console.log(objeto);
							var path = evt.getSource().getBindingContext().getPath();
							var cantPePollo = parseInt(objeto.TOTALPESADA.toString());
							var valor = evt.getSource().getValue();
							var valorVerdadero = valor;
							var valor1 = parseInt(valor.toString());
							var valor2 = parseInt(objeto.UND_JABA_P.toString());
							var valor3 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/RESTANTE");
							// var valor4 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/CANTTOTAL");
							var valor5 = valor3 - (valor1 * valor2) + cantPePollo;
							var getsumajaba = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/SUMACANTJABA")
							var sumajaba = parseInt(getsumajaba, 10);
							var sumavalor1 = parseInt(valor1, 10);
							var canContinue = true;
							if (valor === "" || valor === null || valor === undefined) {
								canContinue = false;
							}
							if (valor5 >= 0) {
								if (canContinue) {
									var llave = {};
									var valor = objeto.VALOR;
									valor = parseFloat(valor).toFixed(2);
									valor3 = valor3 - (valor1 * valor2) + cantPePollo;
									var TOTALPESADA = valor1 * valor2;
									sap.ui.getCore().getModel().setProperty("/pesadaJabaSeleccionada/0/RESTANTE", valor3);
									if (parseInt(valor3.toString()) === 0) {
										this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Completo");
									} else {
										this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Incompleto");
									}
									var CANT_JABAS = parseFloat(valor1).toFixed(2);
									var UND_JABA_P = parseFloat(valor2).toFixed(2);
									var pesopromjaba = parseFloat(seleccionada.PESO_PROM.toString()).toFixed(2);
									var tara = CANT_JABAS * pesopromjaba;
									var pesoNetoGeneral = valor - CANT_JABAS * pesopromjaba;
									var PESO_PROM = (pesoNetoGeneral / TOTALPESADA).toFixed(2);
									console.log(tara);
									console.log(pesopromjaba);
									sap.ui.getCore().getModel().setProperty(path + "/PESO_PROM", PESO_PROM);
									sap.ui.getCore().getModel().setProperty(path + "/CANT_JABAS2", valorVerdadero);
									sap.ui.getCore().getModel().setProperty(path + "/TOTALPESADA", TOTALPESADA);
									//oLista.getBinding("rows").refresh(true);
								} else {
									evt.getSource().setValue(objeto.CANT_JABAS2);
									sap.m.MessageToast.show("Se requiere ingresar un peso.");
								}
							} else {
								evt.getSource().setValue(objeto.CANT_JABAS2);
								sap.m.MessageToast.show("La cantidad total a pesar excede al restante.");
							}
						}.bind(this)
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: palabra + " por Jaba"
					}),
					template: new sap.m.Input({
						type: "Number",
						editable: "{EDITABLE}",
						value: "{UND_JABA_P}",
						change: function (evt) {
							var seleccionada = this.getView().getModel().getProperty("/ordeIngSeleccionadoGranja/0");

							var objeto = evt.getSource().getBindingContext().getObject();
							console.log(objeto);
							var path = evt.getSource().getBindingContext().getPath();
							var cantPePollo = parseInt(objeto.TOTALPESADA.toString());
							var valor = evt.getSource().getValue();
							var valorVerdadero = valor;
							var valor1 = parseInt(objeto.CANT_JABAS.toString());
							var valor2 = parseInt(valor.toString());
							var valor3 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/RESTANTE");
							// var valor4 = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/CANTTOTAL");
							var valor5 = valor3 - (valor1 * valor2) + cantPePollo;
							var getsumajaba = sap.ui.getCore().getModel().getProperty("/pesadaJabaSeleccionada/0/SUMACANTJABA")
							var sumajaba = parseInt(getsumajaba, 10);
							var sumavalor1 = parseInt(valor1, 10);
							var canContinue = true;
							if (valor === "" || valor === null || valor === undefined) {
								canContinue = false;
							}
							if (valor5 >= 0) {
								if (canContinue) {
									var llave = {};
									var valor = objeto.VALOR;
									valor = parseFloat(valor).toFixed(2);
									valor3 = valor3 - (valor1 * valor2) + cantPePollo;
									var TOTALPESADA = valor1 * valor2;
									sap.ui.getCore().getModel().setProperty("/pesadaJabaSeleccionada/0/RESTANTE", valor3);
									if (parseInt(valor3.toString()) === 0) {
										this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Completo");
									} else {
										this.getView().getModel().setProperty(pathGeneral + "/ESTADO", "Incompleto");
									}
									var CANT_JABAS = parseFloat(valor1).toFixed(2);
									var UND_JABA_P = parseFloat(valor2).toFixed(2);
									var pesopromjaba = parseFloat(seleccionada.PESO_PROM.toString()).toFixed(2);
									var tara = CANT_JABAS * pesopromjaba;
									var pesoNetoGeneral = valor - CANT_JABAS * pesopromjaba;
									var PESO_PROM = (pesoNetoGeneral / TOTALPESADA).toFixed(2);
									console.log(tara);
									console.log(pesopromjaba);
									sap.ui.getCore().getModel().setProperty(path + "/PESO_PROM", PESO_PROM);
									sap.ui.getCore().getModel().setProperty(path + "/UND_JABA_P2", valorVerdadero);
									sap.ui.getCore().getModel().setProperty(path + "/TOTALPESADA", TOTALPESADA);
									//oLista.getBinding("rows").refresh(true);
								} else {
									evt.getSource().setValue(objeto.UND_JABA_P2);
									sap.m.MessageToast.show("Se requiere ingresar un peso.");
								}
							} else {
								evt.getSource().setValue(objeto.UND_JABA_P2);
								sap.m.MessageToast.show("La cantidad total a pesar excede al restante.");
							}
						}.bind(this)
					})
				}));
				var oTable = new sap.ui.table.Table({
					visibleRowCount: 1,
					alternateRowColors: true,
					selectionMode: "None",
					width: "38.2rem",
					rows: "{/pesadaJabaSeleccionada}"
				});
				oTable.addColumn(new sap.ui.table.Column({
					width: "5rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Galpón"
					}),
					template: new sap.m.Text({
						text: "{GALPON}"
					})
				}));
				oTable.addColumn(new sap.ui.table.Column({
					width: "5rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Sexo"
					}),
					template: new sap.m.Text({
						text: "{SEXO_TXT}"
					})
				}));
				oTable.addColumn(new sap.ui.table.Column({
					width: "16rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Producto"
					}),
					template: new sap.m.Text({
						text: "{PRODUCTO_TXT}"
					})
				}));
				oTable.addColumn(new sap.ui.table.Column({
					width: "12rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Granja"
					}),
					template: new sap.m.Text({
						text: "{GRANJA_TXT}"
					})
				}));
				var hbox = new sap.m.HBox({
					justifyContent: "Center",
					width: "100%"
				});
				hbox.addItem(oTable);
				var oTable2 = new sap.ui.table.Table({
					visibleRowCount: 1,
					alternateRowColors: true,
					selectionMode: "None",
					width: "38.2rem",
					rows: "{/pesadaJabaSeleccionada}"
				});
				oTable2.addColumn(new sap.ui.table.Column({
					width: "7.5rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Cant. Jabas Ave"
					}),
					template: new sap.m.Text({
						text: "{CANTJABAS}"
					})
				}));
				oTable2.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Cant. Total " + palabra
					}),
					template: new sap.m.Text({
						text: "{CANTTOTAL}"
					})
				}));
				oTable2.addColumn(new sap.ui.table.Column({
					width: "8.5rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Restante de " + palabra
					}),
					template: new sap.m.Text({
						text: "{RESTANTE}"
					})
				}));
				oTable2.addColumn(new sap.ui.table.Column({
					width: "7.2rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: palabra + " por Jaba"
					}),
					template: new sap.m.Text({
						text: "{POLLOJABA}"
					})
				}));
				oTable2.addColumn(new sap.ui.table.Column({
					width: "6.8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Cant. Pesada"
					}),
					template: new sap.m.Text({
						text: "{CANTPESAJE}"
					})
				}));
				var hbox2 = new sap.m.HBox({
					justifyContent: "Center",
					width: "100%"
				});
				hbox2.addItem(oTable2);
				var hbox3 = new sap.m.HBox({
					justifyContent: "Center",
					width: "100%"
				});
				hbox3.addItem(oLista);
				sap.ui.getCore().setModel(model);
				var oDialogSelectItems = new sap.m.Dialog("idDialogSelectItems", {

					title: "Resumen Pesaje x Galpón",
					icon: "sap-icon://activity-2",
					contentWidth: "auto",
					resizable: true,
					draggable: true,
					type: "Message",
					content: [
						hbox,
						hbox2,
						new sap.m.Label({
							width: "100%",
							text: " ",
						}),
						new sap.m.Label({
							width: "100%",
							text: " ",
						}),
						hbox3
					],
					endButton: new sap.m.Button({
						icon: "sap-icon://cancel",
						text: "Cerrar",
						press: function () {

							oDialogSelectItems.close();
						}.bind(this)
					}),
					afterClose: function () {
						oDialogSelectItems.destroy();
						this.getView().byId("idTableJabaAgregar").getBinding("rows").refresh(true);
					}.bind(this),
					afterOpen: function () { }.bind(this)
				});
				oDialogSelectItems.addStyleClass("sapUiSizeCompact");
				oDialogSelectItems.open();

			},
			btnAgregarPesadaJaba: function () {
				var canContinue = true;
				var inputs = [
					this.getView().byId("DTPATR3J"),
					this.getView().byId("DTPATR4J"),
					this.getView().byId("idCantJabaMacho2Crear"),
					this.getView().byId("idPolloJabaMacho2Crear"),
					//this.getView().byId("idPesoPromMJ"),
					this.getView().byId("idPesoPromHJ")
				];
				var fechas2 = [
					this.getView().byId("DTPATR3J"),
					this.getView().byId("DTPATR4J")
				];
				var selects = [
					this.getView().byId("idGalponJabas"),
					this.getView().byId("idProductoJabas"),
					this.getView().byId("idProveedorJaba")
					// this.getView().byId("idLoteMtechJaba")
				];
				if (this.idSeccionSAP !== "3") {
					selects.push(this.getView().byId("idcorralJabas"));
					inputs.push(this.getView().byId("idSexoJaba"));
				}
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue) {

					var sCantPo = this.getView().byId("idPesoPromHJ").getValue();
					var sCantToPo = this.getView().byId("idPolloJabaMacho2Crear").getValue();
					var sCantJaba = this.getView().byId("idCantJabaMacho2Crear").getValue();

					var sCantPesadas = (sCantToPo / sCantPo) / sCantJaba;
					var sValEntero = Math.ceil(sCantPesadas);
					//		sValEntero = sValEntero.toString();
					//		this.getView().byId("idCantPesadas").setText(sValEntero);
					console.log(sValEntero);

					var model = this.getView().getModel();
					var realizar = true;
					var granjaSeleccionado = model.getProperty("/ordeIngSeleccionadoGranja");
					if (this.idSeccionSAP !== "3") {
						if (this.idSeccionSAP !== "2") {
							var objeto = this.getView().byId("idcorralJabas").getSelectedItem().getBindingContext().getObject();
							var objeto2 = this.getView().byId("idGalponJabas").getSelectedItem().getBindingContext().getObject();
							var jaba = model.getProperty("/listTablaJabaAgregado");

							// for (var i = 0; i < jaba.length; i++) {
							// 	if (objeto.CORRAL === jaba[i].CORRAL && objeto2.GALPON === jaba[i].GALPON) {
							// 		realizar = false;
							// 	}
							// }
						} else {
							var objeto2 = this.getView().byId("idGalponJabas").getSelectedItem().getBindingContext().getObject();
							var jaba = model.getProperty("/listTablaJabaAgregado");
							// for (var i = 0; i < jaba.length; i++) {
							// 	if (objeto2.GALPON === jaba[i].GALPON) {
							// 		realizar = false;
							// 	}
							// }
						}
					} else {
						var objeto2 = this.getView().byId("idGalponJabas").getSelectedItem().getBindingContext().getObject();
						var jaba = model.getProperty("/listTablaJabaAgregado");
					}
					if (realizar) {
						var fehca01 = this.getView().byId("DTPATR3J").getDateValue();
						var fehca02 = this.getView().byId("DTPATR4J").getDateValue();
						if (fehca01 > fehca02) {
							canContinue = false;
						}
						if (canContinue) {
							var llave = {};
							var javaV = [];
							var detalleAtrapado = model.getProperty(this.pathJabas + "/DETALLE");
							var maximo = 0;
							for (var a = 0; a < detalleAtrapado.length; a++) {
								if (maximo < detalleAtrapado[a].ID) {
									maximo = detalleAtrapado[a].ID;
								}
							}
							maximo++;
							// var objeto2 = this.getView().byId("idProductoAtrapado").getSelectedItem().getBindingContext().getObject();
							llave.ID = maximo;
							llave.GRANJA_TXT = granjaSeleccionado[0].GRANJA_TXT;
							llave.FARMNO = granjaSeleccionado[0].FARMNO;
							llave.GRANJA = granjaSeleccionado[0].FARMNO;
							var fechaInicio = this.getView().byId("DTPATR3J").getValue();
							llave.PROINICIO = fechaInicio;
							var fechaInicioSplit = fechaInicio.split(" - ");

							llave.PROINICIOFEC = fechaInicioSplit[1];
							llave.PROINICIOHOUR = fechaInicioSplit[0];

							var fechaFinal = this.getView().byId("DTPATR4J").getValue();
							llave.PROFINAL = fechaFinal;
							var fechaFinalSplit = fechaFinal.split(" - ");
							llave.GALPON = this.getView().byId("idGalponJabas").getSelectedItem().getKey();
							llave.PROFINALFEC = fechaFinalSplit[1];
							llave.PROFINALHOUR = fechaFinalSplit[0];
							if (this.idSeccionSAP !== "3") {
								llave.CORRAL = this.getView().byId("idcorralJabas").getSelectedItem().getKey();
								llave.PESOPOLLO = this.getView().byId("idcorralJabas").getValue();
								llave.DESCARTE = "";
							} else {
								llave.CORRAL = "";
								var check = this.getView().byId("idCheckBoxDescarte").getSelected();
								if (check) {
									llave.DESCARTE = "X";
								} else {
									llave.DESCARTE = "";
								}

								llave.PESOPOLLO = "";
							}

							llave.CANTTOTAL = this.getView().byId("idPolloJabaMacho2Crear").getValue();
							llave.CANTJABAS = this.getView().byId("idCantJabaMacho2Crear").getValue();

							// llave.PESOPOLLO = 'NULO';
							//this.getView().byId("idPesoPromMJ").getValue();
							llave.POLLOJABA = this.getView().byId("idPesoPromHJ").getValue();
							if (this.idSeccionSAP !== "3") {
								if (this.getView().byId("idSexoJaba").getItems().length === 0) {
									llave.SEXO_TXT = "";
									llave.SEXO = "";
								} else {
									llave.SEXO_TXT = this.getView().byId("idSexoJaba").getSelectedItem().getText();
									llave.SEXO = this.getView().byId("idSexoJaba").getSelectedItem().getKey();
								}
							}
							// if (this.getView().byId("idLoteMtechJaba").getItems().length === 0) {
							// 	llave.LOTE_TXT = "";
							// 	llave.LOTE = "";
							// } else {
							// 	llave.LOTE_TXT = this.getView().byId("idLoteMtechJaba").getSelectedItem().getText();
							// 	llave.LOTE = this.getView().byId("idLoteMtechJaba").getSelectedItem().getKey();
							// }
							if (this.getView().byId("idProductoJabas").getItems().length === 0) {
								llave.PRODUCTO_TXT = "";
								llave.PRODUCTO = "";
							} else {
								var producto = this.getView().byId("idProductoJabas").getSelectedItem().getText();
								producto = producto.split('-')[0];
								console.log(producto);
								llave.PRODUCTO = this.getView().byId("idProductoJabas").getSelectedItem().getKey();
								llave.PRODUCTO_TXT = producto + '-' + parseInt(llave.PRODUCTO);

							}
							if (this.getView().byId("idProveedorJaba").getItems().length === 0) {
								llave.LIFNR_TXT = "";
								llave.LIFNR_CAP = "";
							} else {
								llave.LIFNR_TXT = this.getView().byId("idProveedorJaba").getSelectedItem().getText();
								llave.LIFNR_CAP = this.getView().byId("idProveedorJaba").getSelectedItem().getKey();
							}

							llave.CANTPESAJE = sValEntero;

							llave.PESAJE = [];
							llave.ESTADO = "Incompleto";
							llave.CONTEO = 0;
							llave.RESTANTE = llave.CANTTOTAL;
							llave.SUMACANTJABA = 0;
							jaba.push(llave);

							console.log(jaba);
							model.setProperty("/listTablaJabaAgregado", jaba);
							model.setProperty(this.pathJabas + "/DETALLE", jaba);
							this.getView().byId("idTableJabaAgregar").getBinding("rows").refresh(true);
							this.getView().byId("idPolloJabaMacho2Crear").setValue("0");
							this.getView().byId("idCantJabaMacho2Crear").setValue("0");
							this.getView().byId("idPesoPromHJ").setValue("0");
						} else {
							var dialog = new sap.m.Dialog({
								title: "Alerta",
								type: "Message",
								icon: "sap-icon://away",
								state: "Warning",
								content: new sap.m.Text({
									text: "El proceso inicial debe ser menor o igual al proceso final."

								}),
								beginButton: new sap.m.Button({
									text: "Aceptar",
									type: "Emphasized",
									press: function () {
										dialog.close();
									}
								}),
								afterClose: function () {
									dialog.destroy();
								}
							});
							this.getView().setBusy(false);
							dialog.open();
						}
					} else {
						var mensajeR = "";
						if (this.idSeccionSAP !== "2") {
							mensajeR = "No se puede agregar el mismo galpón y corral."
						} else {
							mensajeR = "No se puede agregar el mismo galpón."
						}
						var dialog = new sap.m.Dialog({
							title: "Error",
							type: "Message",
							state: "Error",
							content: new sap.m.Text({
								text: mensajeR

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();
									dialog.destroy();

								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});

						dialog.open();
					}

				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere seleccionar todos los campos."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}

			},
			btnAgregarPesadaJaba2: function () {
				var canContinue = true;
				var inputs = [
					this.getView().byId("DTPATR4J01"),
					this.getView().byId("DTPATR3J01"),
					this.getView().byId("idCantJabaMacho2Crear01"),
					this.getView().byId("idPolloJabaMacho2Crear01"),
					this.getView().byId("idPesoPromHJ01")
				];
				var fechas2 = [
					this.getView().byId("DTPATR4J01"),
					this.getView().byId("DTPATR3J01")
				];
				var selects = [
					this.getView().byId("idGalponJabas01"),
					this.getView().byId("idProductoJabas01"),
					this.getView().byId("idProveedorJaba01")
				];
				if (this.idSeccionSAP !== "3") {
					selects.push(this.getView().byId("idcorralJabas01"));
					inputs.push(this.getView().byId("idSexoJaba01"));
				}
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue) {

					var sCantPo = this.getView().byId("idPesoPromHJ01").getValue();
					var sCantToPo = this.getView().byId("idPolloJabaMacho2Crear01").getValue();
					var sCantJaba = this.getView().byId("idCantJabaMacho2Crear01").getValue();

					var sCantPesadas = (sCantToPo / sCantPo) / sCantJaba;
					var sValEntero = Math.ceil(sCantPesadas);
					//		sValEntero = sValEntero.toString();
					//		this.getView().byId("idCantPesadas").setText(sValEntero);
					console.log(sValEntero);

					var model = this.getView().getModel();
					var realizar = true;

					if (this.idSeccionSAP !== "2" && this.idSeccionSAP !== "3") {
						var objeto = this.getView().byId("idcorralJabas01").getSelectedItem().getBindingContext().getObject();
						var objeto2 = this.getView().byId("idGalponJabas01").getSelectedItem().getBindingContext().getObject();
						var jaba = model.getProperty("/listTablaJabaAgregado");
						var granjaSeleccionado = model.getProperty("/ordeIngSeleccionadoGranja");
						// for (var i = 0; i < jaba.length; i++) {
						// 	if (objeto.CORRAL === jaba[i].CORRAL && objeto2.GALPON === jaba[i].GALPON) {
						// 		realizar = false;
						// 	}
						// }
					} else {
						var objeto2 = this.getView().byId("idGalponJabas01").getSelectedItem().getBindingContext().getObject();
						var jaba = model.getProperty("/listTablaJabaAgregado");
						var granjaSeleccionado = model.getProperty("/ordeIngSeleccionadoGranja");
						// for (var i = 0; i < jaba.length; i++) {
						// 	if (objeto2.GALPON === jaba[i].GALPON) {
						// 		realizar = false;
						// 	}
						// }
					}
					if (realizar) {
						var fehca01 = this.getView().byId("DTPATR3J01").getDateValue();
						var fehca02 = this.getView().byId("DTPATR4J01").getDateValue();
						if (fehca01 > fehca02) {
							canContinue = false;
						}
						if (canContinue) {
							var llave = {};
							var javaV = [];
							var detalleAtrapado = model.getProperty(this.pathJabas + "/DETALLE");
							var maximo = 0;
							for (var a = 0; a < detalleAtrapado.length; a++) {
								if (maximo < detalleAtrapado[a].ID) {
									maximo = detalleAtrapado[a].ID;
								}
							}
							maximo++;
							// var objeto2 = this.getView().byId("idProductoAtrapado").getSelectedItem().getBindingContext().getObject();
							llave.ID = maximo;
							llave.GRANJA_TXT = granjaSeleccionado[0].GRANJA_TXT;
							llave.FARMNO = granjaSeleccionado[0].FARMNO;
							llave.GRANJA = granjaSeleccionado[0].FARMNO;
							var fechaInicio = this.getView().byId("DTPATR3J01").getValue();
							llave.PROINICIO = fechaInicio;
							var fechaInicioSplit = fechaInicio.split(" - ");

							llave.PROINICIOFEC = fechaInicioSplit[1];
							llave.PROINICIOHOUR = fechaInicioSplit[0];

							var fechaFinal = this.getView().byId("DTPATR4J01").getValue();
							llave.PROFINAL = fechaFinal;
							var fechaFinalSplit = fechaFinal.split(" - ");

							llave.PROFINALFEC = fechaFinalSplit[1];
							llave.PROFINALHOUR = fechaFinalSplit[0];
							if (this.idSeccionSAP !== "3") {
								llave.CORRAL = this.getView().byId("idcorralJabas01").getSelectedItem().getKey();
								llave.PESOPOLLO = this.getView().byId("idcorralJabas01").getValue();
								llave.DESCARTE = "";
							} else {
								var check = this.getView().byId("idCheckBoxDescarteE").getSelected();
								if (check) {
									llave.DESCARTE = "X";
								} else {
									llave.DESCARTE = "";
								}
								llave.CORRAL = "";
								llave.PESOPOLLO = "";
							}
							llave.GALPON = this.getView().byId("idGalponJabas01").getSelectedItem().getKey();

							llave.CANTTOTAL = this.getView().byId("idPolloJabaMacho2Crear01").getValue();
							llave.CANTJABAS = this.getView().byId("idCantJabaMacho2Crear01").getValue();

							// llave.PESOPOLLO = 'NULO';
							//this.getView().byId("idPesoPromMJ").getValue();
							llave.POLLOJABA = this.getView().byId("idPesoPromHJ01").getValue();
							if (this.idSeccionSAP !== "3") {
								if (this.getView().byId("idSexoJaba01").getItems().length === 0) {
									llave.SEXO_TXT = "";
									llave.SEXO = "";
								} else {
									llave.SEXO_TXT = this.getView().byId("idSexoJaba01").getSelectedItem().getText();
									llave.SEXO = this.getView().byId("idSexoJaba01").getSelectedItem().getKey();
								}
							} else {
								llave.SEXO_TXT = "";
								llave.SEXO = "";
							}
							// if (this.getView().byId("idLoteMtechJaba").getItems().length === 0) {
							// 	llave.LOTE_TXT = "";
							// 	llave.LOTE = "";
							// } else {
							// 	llave.LOTE_TXT = this.getView().byId("idLoteMtechJaba").getSelectedItem().getText();
							// 	llave.LOTE = this.getView().byId("idLoteMtechJaba").getSelectedItem().getKey();
							// }
							if (this.getView().byId("idProductoJabas01").getItems().length === 0) {
								llave.PRODUCTO_TXT = "";
								llave.PRODUCTO = "";
							} else {
								var producto = this.getView().byId("idProductoJabas01").getSelectedItem().getText();
								producto = producto.split('-')[0];
								console.log(producto);
								llave.PRODUCTO = this.getView().byId("idProductoJabas01").getSelectedItem().getKey();
								llave.PRODUCTO_TXT = producto + '-' + parseInt(llave.PRODUCTO);

							}
							if (this.getView().byId("idProveedorJaba01").getItems().length === 0) {
								llave.LIFNR_TXT = "";
								llave.LIFNR_CAP = "";
							} else {
								llave.LIFNR_TXT = this.getView().byId("idProveedorJaba01").getSelectedItem().getText();
								llave.LIFNR_CAP = this.getView().byId("idProveedorJaba01").getSelectedItem().getKey();
							}

							llave.CANTPESAJE = sValEntero;

							llave.PESAJE = [];
							llave.ESTADO = "Incompleto";
							llave.CONTEO = 0;
							llave.RESTANTE = llave.CANTTOTAL;
							llave.SUMACANTJABA = 0;
							jaba.push(llave);

							console.log(jaba);
							model.setProperty("/listTablaJabaAgregado", jaba);
							model.setProperty(this.pathJabas + "/DETALLE", jaba);
							this.getView().byId("idTableJabaAgregarJaba01").getBinding("rows").refresh(true);
							this.getView().byId("idPolloJabaMacho2Crear01").setValue("0");
							this.getView().byId("idCantJabaMacho2Crear01").setValue("0");
							this.getView().byId("idPesoPromHJ01").setValue("0");
						} else {
							var dialog = new sap.m.Dialog({
								title: "Alerta",
								type: "Message",
								icon: "sap-icon://away",
								state: "Warning",
								content: new sap.m.Text({
									text: "El proceso inicial debe ser menor o igual al proceso final."
								}),
								beginButton: new sap.m.Button({
									text: "Aceptar",
									type: "Emphasized",
									press: function () {
										dialog.close();
									}
								}),
								afterClose: function () {
									dialog.destroy();
								}
							});
							this.getView().setBusy(false);
							dialog.open();
						}
					} else {
						var mensajeR = "";
						if (this.idSeccionSAP !== "2") {
							mensajeR = "No se puede agregar el mismo galpón y corral."
						} else {
							mensajeR = "No se puede agregar el mismo galpón."
						}
						var dialog = new sap.m.Dialog({
							title: "Error",
							type: "Message",
							state: "Error",
							content: new sap.m.Text({
								text: mensajeR

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();
									dialog.destroy();

								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});

						dialog.open();
					}

				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere seleccionar todos los campos."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}

			},
			sValxDef: function () {
				var sSexo = this.getView().byId("idSexoJaba").getSelectedKey();
				if (sSexo === "M") {
					//this.getView().byId("idPesoPromMJ").setValue("3.00");
					this.getView().byId("idPesoPromHJ").setValue("7");
				} else if (sSexo === "H") {
					//this.getView().byId("idPesoPromMJ").setValue("2.50");
					this.getView().byId("idPesoPromHJ").setValue("8");
				} else {
					console.log(sSexo);
				}
			},
			habilitarBotonEstadoPesado: function (estado) {
				if (estado !== "" && estado !== undefined && estado !== null) {
					if (this.tipoPesada === "INICIO") {
						if (this.idSeccionSAP === "1") {
							if (this.idEscenarioSAP === "1") {
								if (estado === "1" || estado === "2" || estado === "3" || estado === "4") {
									return true;
								} else {
									return false;
								}
							} else if (this.idEscenarioSAP === "2") {
								if (estado === "1" || estado === "3" || estado === "4") {
									return true;
								} else {
									return false;
								}
							} else if (this.idEscenarioSAP === "3") {
								if (estado === "1" || estado === "3" || estado === "4") {
									return true;
								} else {
									return false;
								}
							} else {
								if (estado === "1" || estado === "4") {
									return false;
								} else {
									return true;
								}
							}
						} else {
							if (this.idSeccionSAP === "2") {
								if (estado === "1" || estado === "2" || estado === "3") {
									return true;
								} else {
									return false;
								}
							} else {
								if (estado === "2") {
									return true;
								} else {
									return false;
								}
							}
						}
					} else if (this.tipoPesada === "FINAL" && estado === "5") {
						return true;
					} else if (this.tipoPesada === "REF" && estado === "R") {
						return true;
					} else {
						return false;
					}
				} else {
					return false;
				}
			},
			habilitarBotonEstadoLavado: function (estado) {
				if (estado !== "" && estado !== undefined && estado !== null) {
					if (this.idSeccionSAP === "1") {
						if (this.idEscenarioSAP === "1") {
							if (estado === "1" || estado === "2" || estado === "3" || estado === "4") {
								return true;
							} else {
								return false;
							}
						} else if (this.idEscenarioSAP === "2") {
							if (estado === "1" || estado === "3" || estado === "4") {
								return true;
							} else {
								return false;
							}
						} else if (this.idEscenarioSAP === "3") {
							if (estado === "1" || estado === "3" || estado === "4") {
								return true;
							} else {
								return false;
							}
						} else {
							if (estado === "1" || estado === "4") {
								return false;
							} else {
								return true;
							}
						}
					} else {
						if (this.idSeccionSAP === "2") {
							if (estado === "1" || estado === "2" || estado === "3") {
								return true;
							} else {
								return false;
							}
						} else {
							if (estado === "3") {
								return true;
							} else {
								return false;
							}
						}
					}

				} else {
					return false;
				}
			},
			habilitarBotonEstadoCaptura: function (estado) {
				if (estado !== "" && estado !== undefined && estado !== null) {
					if (estado === "4") {
						return true;
					} else if (estado === "C") {
						return false;
					} else {
						return false;
					}
				} else {
					return false;
				}
			},
			habilitarBotonEstadoCaptura2: function (estado, guia) {
				if (estado !== "" && estado !== undefined && estado !== null) {
					if (estado === "4") {
						if (guia === "") {
							return true;
						} else {
							return false;
						}
					} else {
						return false;
					}
				} else {
					return false;
				}
			},
			habilitarBotonEstadoPesado2: function (estado) {
				if (estado !== "" && estado !== undefined && estado !== null) {
					if (estado === "2") {
						return true;
					} else {
						return false;
					}
				} else {
					return false;
				}
			},
			habilitarBotonEstadoPesadoXjaba: function (estado) {
				if (estado !== "" && estado !== undefined && estado !== null) {
					if (estado === "6") {
						return true;
					} else {
						return false;
					}
				} else {
					return false;
				}
			},
			estadoBotonVisible: function (estado) {
				if (estado !== "" && estado !== undefined && estado !== null) {
					if (this.idSeccionSAP === "1") {
						if (this.idEscenarioSAP === "1") {
							if (estado === "1" || estado === "2" || estado === "3" || estado === "4") {
								return true;
							} else {
								return false;
							}
						} else if (this.idEscenarioSAP === "2") {
							if (estado === "1" || estado === "3" || estado === "4") {
								return true;
							} else {
								return false;
							}
						} else if (this.idEscenarioSAP === "3") {
							if (estado === "1" || estado === "3" || estado === "4") {
								return true;
							} else {
								return false;
							}
						} else {
							// if (estado === "1" || estado === "4") {
							if (estado === "4") {
								return false;
							} else {
								return true;
							}
						}
					} else {
						if (this.idSeccionSAP === "2") {
							if (estado === "1" || estado === "2" || estado === "3") {
								return true;
							} else {
								return false;
							}
						} else if (this.idSeccionSAP === "5") {
							if (estado === "I") {
								return false;
							} else {
								return true;
							}
						} else {
							if (estado === "5") {
								return false;
							} else {
								return true;
							}
						}
					}
				} else {
					return false;
				}
			},
			estadoBotonVisibleOI: function (estado) {
				if (estado !== "" && estado !== undefined && estado !== null) {
					if (this.idSeccionSAP === "1") {
						if (this.idEscenarioSAP === "1") {
							if (estado !== "P") {
								return true;
							} else {
								return false;
							}
						} else if (this.idEscenarioSAP === "2") {
							if (estado === "1" || estado === "3" || estado === "4") {
								return true;
							} else {
								return false;
							}
						} else if (this.idEscenarioSAP === "3") {
							if (estado === "1" || estado === "3" || estado === "4") {
								return true;
							} else {
								return false;
							}
						} else {
							// if (estado === "1" || estado === "4") {
							if (estado === "4") {
								return false;
							} else {
								return true;
							}
						}
					} else {
						if (this.idSeccionSAP === "2") {
							if (estado === "1" || estado === "2" || estado === "3") {
								return true;
							} else {
								return false;
							}
						} else if (this.idSeccionSAP === "5") {
							if (estado === "I") {
								return false;
							} else {
								return true;
							}
						} else {
							if (estado === "5") {
								return false;
							} else {
								return true;
							}
						}
					}
				} else {
					return false;
				}
			},
			sexoEstadoFormato: function (sexo) {
				if (sexo !== null && sexo !== undefined && sexo !== "") {
					if (sexo === "M") {
						return "Information";
					} else {
						return "Error";
					}
				} else {
					return "None";
				}
			},
			pesEstadoFormato: function (sexo) {
				if (sexo !== null && sexo !== undefined && sexo !== "") {
					if (sexo === "Completo") {
						return "Success";
					} else {
						return "Error";
					}
				} else {
					return "None";
				}
			},
			descarteFormatoTexto: function (descarte) {
				if (descarte !== null && descarte !== undefined) {
					if (descarte === "X") {
						return "Descarte";
					} else {
						return "Regular";
					}
				} else {
					return "Ninguno";
				}
			},
			descarteFormato: function (descarte) {
				if (descarte !== null && descarte !== undefined) {
					if (descarte === "X") {
						return "Success";
					} else {
						return "Error";
					}
				} else {
					return "None";
				}
			},
			btnEliminarAtrapadoDetalle: function (valor) {
				var objeto = valor;
				var idTableAtrapadoAgregar = this.getView().getModel().getProperty("/listTablaAtrapadoAgregado");
				var lenghtOrden = idTableAtrapadoAgregar.length;
				for (var i = 0; i < lenghtOrden; i++) {
					if (this.idSeccionSAP === "1") {
						// if (idTableAtrapadoAgregar[i].GALPON === objeto.GALPON && idTableAtrapadoAgregar[i].CORRAL === objeto.CORRAL &&
						// 	idTableAtrapadoAgregar[i].PRODUCTO === objeto.PRODUCTO && idTableAtrapadoAgregar[i].LIFNR_CAP === objeto.LIFNR_CAP) {
						if (idTableAtrapadoAgregar[i].ID === objeto.ID) {
							idTableAtrapadoAgregar.splice(i, 1);
							this.getView().getModel().setProperty("/listTablaAtrapadoAgregado", idTableAtrapadoAgregar);
							this.getView().byId("idTableAtrapadoAgregar").getBinding("rows").refresh(true);
							this.getView().byId("idTableAtrapadoAgregar2").getBinding("rows").refresh(true);
							sap.m.MessageToast.show("Se eliminó el Galpón.");
							return;
						}
					} else {
						// if (idTableAtrapadoAgregar[i].GALPON === objeto.GALPON && idTableAtrapadoAgregar[i].PRODUCTO === objeto.PRODUCTO) {
						if (idTableAtrapadoAgregar[i].ID === objeto.ID) {
							idTableAtrapadoAgregar.splice(i, 1);
							this.getView().getModel().setProperty("/listTablaAtrapadoAgregado", idTableAtrapadoAgregar);
							this.getView().byId("idTableAtrapadoAgregar").getBinding("rows").refresh(true);
							this.getView().byId("idTableAtrapadoAgregar2").getBinding("rows").refresh(true);
							sap.m.MessageToast.show("Se eliminó el Galpón.");
							return;
						}
					}
				}
			},

			btnEliminarJabaoDetalle: function (valor) {
				var objeto = valor;
				var listTablaJabaAgregado = this.getView().getModel().getProperty("/listTablaJabaAgregado");
				var lenghtOrden = listTablaJabaAgregado.length;
				for (var i = 0; i < lenghtOrden; i++) {
					if (listTablaJabaAgregado[i].ID === objeto.ID) {
						listTablaJabaAgregado.splice(i, 1);
						this.getView().getModel().setProperty("/listTablaJabaAgregado", listTablaJabaAgregado);
						this.getView().byId("idTableJabaAgregar").getBinding("rows").refresh(true);
						sap.m.MessageToast.show("Se eliminó el Galpón.");
						return;
					}
				}
			},
			btnEliminarOIOrigen: function (valor) {
				var objeto = valor;
				var ordenIngresoOrigen = this.getView().getModel().getProperty("/ordenIngresoOrigen");
				var lenghtOrden = ordenIngresoOrigen.length;
				for (var i = 0; i < lenghtOrden; i++) {
					if (ordenIngresoOrigen[i].ID === objeto.ID) {
						ordenIngresoOrigen.splice(i, 1);
						this.getView().getModel().setProperty("/ordenIngresoOrigen", ordenIngresoOrigen);
						this.getView().byId("idTableOIOrigen").getBinding("rows").refresh(true);
						sap.m.MessageToast.show("Se eliminó la Orden de ingreso origen.");
						return;
					}
				}
			},
			btnEliminarOIDestino: function (valor) {
				var objeto = valor;
				var ordenIngresoDestino = this.getView().getModel().getProperty("/ordenIngresoDestino");
				var lenghtOrden = ordenIngresoDestino.length;
				for (var i = 0; i < lenghtOrden; i++) {
					if (ordenIngresoDestino[i].ID === objeto.ID) {
						ordenIngresoDestino.splice(i, 1);
						this.getView().getModel().setProperty("/ordenIngresoDestino", ordenIngresoDestino);
						this.getView().byId("idTableOIOrigen2").getBinding("rows").refresh(true);
						sap.m.MessageToast.show("Se eliminó la Orden de ingreso destino.");
						return;
					}
				}
			},
			btnEliminarAtrapadoGranja: function (valor) {
				var objeto = valor;
				var model = this.getView().getModel();
				var orgAtrapadoGranja = this.getView().getModel().getProperty("/orgAtrapadoGranja");
				var lenghtOrden = orgAtrapadoGranja.length;
				for (var i = 0; i < lenghtOrden; i++) {
					if (orgAtrapadoGranja[i].POS === objeto.POS) {
						orgAtrapadoGranja.splice(i, 1);
						this.getView().getModel().setProperty("/orgAtrapadoGranja", orgAtrapadoGranja);
						this.getView().byId("idTablaAtrapadoGranja").getBinding("rows").refresh(true);

						this.getView().byId("idAgregarAtrapado").setEnabled(false);
						model.setProperty("/ordeIngSeleccionadoGranja", []);
						model.setProperty("/listTablaAtrapadoAgregado", []);
						model.setProperty("/listaGalpon", []);
						model.setProperty("/listaLoteMtche", []);
						this.getView().byId("idGalponAtrapado").setValue("");
						this.pathAtrapado = null;
						// this.getView().byId("idLoteMtechAtrapado").setEnabled(false);
						this.getView().byId("idPesoPromM").setEnabled(false);
						this.getView().byId("idCantCerdos").setEnabled(false);
						this.getView().byId("idPesoPromH").setEnabled(false);
						this.getView().byId("idPolloJabaHembra").setEnabled(false);
						this.getView().byId("idCantJabaHembra").setEnabled(false);
						this.getView().byId("idCantJabaMacho").setEnabled(false);
						this.getView().byId("DTPATR3").setEnabled(false);
						this.getView().byId("DTPATR4").setEnabled(false);
						this.getView().byId("idGalponAtrapado").setEnabled(false);
						this.getView().byId("idProductoAtrapado").setEnabled(false);
						this.getView().byId("idPolloJabaMacho").setEnabled(false);
						this.getView().byId("idCorralAtrapado").setEnabled(false);
						this.getView().byId("idProveedorJaba2").setEnabled(false);

						this.getView().byId("idProductoAtrapadoC").setEnabled(false);
						this.getView().byId("idGalponAtrapadoC").setEnabled(false);
						this.getView().byId("idProveedorJaba222").setEnabled(false);
						this.getView().byId("idCorralAtrapadoC").setEnabled(false);
						this.getView().byId("DTPATR3C").setEnabled(false);
						this.getView().byId("DTPATR4C").setEnabled(false);
						this.getView().byId("idCantJabaCap").setEnabled(false);
						this.getView().byId("idPesoPromMCap").setEnabled(false);
						this.getView().byId("idPolloJabaCap").setEnabled(false);

						this.getView().byId("idProductoAtrapadoC2").setEnabled(false);
						this.getView().byId("idGalponAtrapadoC2").setEnabled(false);
						this.getView().byId("idProveedorJaba2222").setEnabled(false);
						this.getView().byId("idCorralAtrapadoC2").setEnabled(false);
						this.getView().byId("DTPATR3C2").setEnabled(false);
						this.getView().byId("DTPATR4C2").setEnabled(false);
						this.getView().byId("idCantJabaCap2").setEnabled(false);
						this.getView().byId("idPesoPromMCap2").setEnabled(false);
						this.getView().byId("idPolloJabaCap2").setEnabled(false);

						this.getView().byId("idTablaAtrapadoGranja2").clearSelection();
						this.getView().byId("idTablaAtrapadoGranja").clearSelection();
						this.getView().byId("idTableCapturaAgregar").clearSelection();
						this.getView().byId("idTableCapturaAgregar2").clearSelection();
						this.getView().byId("idTablaCapturaGranja").clearSelection();
						this.getView().byId("idTablaCapturaGranja2").clearSelection();
						sap.m.MessageToast.show("Se eliminó la Granja.");
						return;
					}
				}
			},
			btnEliminarJabaGranja: function (valor) {
				var objeto = valor;
				var model = this.getView().getModel();
				var orgJabasGranja = this.getView().getModel().getProperty("/orgJabasGranja");
				var lenghtOrden = orgJabasGranja.length;
				for (var i = 0; i < lenghtOrden; i++) {
					if (orgJabasGranja[i].POS === objeto.POS) {
						this.sCheckCerrado = "false";
						orgJabasGranja.splice(i, 1);
						this.getView().getModel().setProperty("/orgJabasGranja", orgJabasGranja);
						this.getView().byId("idTablaJabaGranja").getBinding("rows").refresh(true);

						this.getView().byId("idAgregarJabaDet").setEnabled(false);
						model.setProperty("/ordeIngSeleccionadoGranja", []);
						model.setProperty("/listTablaJabaAgregado", []);
						model.setProperty("/listaGalpon", []);
						model.setProperty("/listaLoteMtche", []);
						this.getView().byId("idGalponJabas").setValue("");
						// this.getView().byId("idLoteMtechJaba").setValue("");
						this.pathJabas = null;
						this.getView().byId("idGalponJabas").setEnabled(false);
						this.getView().byId("idProductoJabas").setEnabled(false);
						this.getView().byId("DTPATR3J").setEnabled(false);
						this.getView().byId("DTPATR4J").setEnabled(false);
						this.getView().byId("idCantJabaMacho2Crear").setEnabled(false);
						this.getView().byId("idPolloJabaMacho2Crear").setEnabled(false);
						this.getView().byId("idcorralJabas").setEnabled(false);
						this.getView().byId("idPesoPromHJ").setEnabled(false);
						this.getView().byId("idSexoJaba").setEnabled(false);
						this.getView().byId("idProveedorJaba").setEnabled(false);
						//	this.getView().byId("idLoteMtechJaba").setEnabled(false);
						sap.m.MessageToast.show("Se eliminó la Granja.");
						this.getView().byId("idTablaJabaGranja").clearSelection();
						this.getView().byId("idTablaJabaGranjaJaba01").clearSelection();
						return;
					}
				}
			},
			btnInsertarPeso: function () {
				// this.getView().setBusy(true);
				this.getView().byId("idGuardarPeso").setEnabled(true);
				var canContinue = true;
				var inputs = [
					this.getView().byId("idPesoPesado"),
					this.getView().byId("DTP3"),
					this.getView().byId("DTP4")
				];
				var fechas2 = [
					this.getView().byId("DTP3"),
					this.getView().byId("DTP4")
				];
				var selects = [
					this.getView().byId("idComboUbicacion")
				];
				if (this.idSeccionSAP !== "2") {
					if (this.tipoPesada === "FINAL") {
						var valor = this.getView().byId("idStepPesado").getValue();
						if (valor === null || valor === undefined || valor === "") {
							inputs.push(this.getView().byId("idStepPesado"));
						} else {
							valor = parseFloat(valor.toString());
							if (valor < 0) {
								canContinue = false;
								this.getView().byId("idStepPesado").setValueState("Error");
							} else {
								this.getView().byId("idStepPesado").setValueState("None");
							}
						}
					} else {
						inputs.push(this.getView().byId("idStepPesado"));
					}
				} else {
					if (this.tipoPesada === "FINAL") {
						// selects.push(this.getView().byId("idIncidencia"));
						inputs.push(this.getView().byId("idUnidadess"));
					}
				}
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue) {
					if (this.tipoPesada === "FINAL" || this.idSeccionSAP !== "2") {
						var inputValor = this.getView().byId("idPesoPesado");
						var valor = parseInt(inputValor.getValue().toString());
						if (valor === 0) {
							inputValor.setValueState("Error");
							canContinue = false;
						}
					}
				}
				if (canContinue) {
					var model = this.getView().getModel();
					var fehca01 = this.getView().byId("DTP3").getDateValue();
					var fehca02 = this.getView().byId("DTP4").getDateValue();
					console.log(fehca01);
					console.log(fehca02);
					if (fehca01 > fehca02) {
						canContinue = false;
					}
					if (canContinue) {
						var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
						var llaveOrdenPeso = {};
						llaveOrdenPeso.MANDT = "";
						llaveOrdenPeso.ID = ordeIngSeleccionado[0].ID;
						llaveOrdenPeso.ID_UBI = this.getView().byId("idComboUbicacion").getSelectedItem().getKey();
						var fechaIngreso = this.getView().byId("DTP3").getValue();
						var fechaIngresoSplit = fechaIngreso.split(" - ");
						var fechaSalida = this.getView().byId("DTP4").getValue();
						var fechaSalidaSplit = fechaSalida.split(" - ");
						llaveOrdenPeso.FEC_INGRESO = fechaIngresoSplit[1];
						llaveOrdenPeso.FEC_SALIDA = fechaSalidaSplit[1];
						llaveOrdenPeso.HOR_INGRESO = fechaIngresoSplit[0];
						llaveOrdenPeso.HOR_SALIDA = fechaSalidaSplit[0];

						llaveOrdenPeso.COMENTARIO = this.getView().byId("idComentarioPesaje").getValue();
						llaveOrdenPeso.ERNAM = "";
						llaveOrdenPeso.ERDAT = "";
						llaveOrdenPeso.ERZET = "";
						llaveOrdenPeso.AENAM = "";
						llaveOrdenPeso.AEDAT = "";
						llaveOrdenPeso.AEZET = "";
						llaveOrdenPeso.TICKET = this.getView().byId("idTicketPesada").getValue();

						if (this.tipoPesada === "INICIO") {
							var ID = "PESINCR";
							if (this.idSeccionSAP === "2") {
								llaveOrdenPeso.CANTIDAD_JABAS = "";
							} else {
								llaveOrdenPeso.CANTIDAD_JABAS = parseInt(this.getView().byId("idStepPesado").getValue().toString()).toString();
							}
							llaveOrdenPeso.PESO_AVE = parseFloat(this.getView().byId("idPesoPesado").getValue()).toFixed(2);
						} else if (this.tipoPesada === "FINAL") {

							//PESFICECR
							if (this.idSeccionSAP === "2") {
								var ID = "PESFICECR";
								llaveOrdenPeso.CANTIDAD_JABAS = "";
							} else {
								var ID = "PESFICR";
								llaveOrdenPeso.JABAS_VACIAS = parseInt(this.getView().byId("idStepPesado").getValue().toString()).toString();
								llaveOrdenPeso.UNIDADES = parseInt(this.getView().byId("idUnidadess").getValue().toString()).toString();
								var itemSeleccionado = this.getView().byId("idIncidencia").getSelectedItem();
								if (itemSeleccionado === null || itemSeleccionado === undefined || itemSeleccionado === "") {
									llaveOrdenPeso.ID_INCI = "";
								} else {
									llaveOrdenPeso.ID_INCI = this.getView().byId("idIncidencia").getSelectedItem().getKey();
								}
							}
							llaveOrdenPeso.PESO = parseFloat(this.getView().byId("idPesoPesado").getValue()).toFixed(2);
						} else {
							var ID = "PESREFCECR";
							if (this.idSeccionSAP === "2") {
								llaveOrdenPeso.CANTIDAD_JABAS = "";
							} else {
								llaveOrdenPeso.JABAS_VACIAS = parseInt(this.getView().byId("idStepPesado").getValue().toString()).toString();
							}
							llaveOrdenPeso.PESO = parseFloat(this.getView().byId("idPesoPesado").getValue()).toFixed(2);
						}
						var ITAB = [];
						ITAB.push(llaveOrdenPeso);
						console.log(llaveOrdenPeso);
						ITAB = JSON.stringify(ITAB);
						var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null +
							"/" + null +
							"/" + null + "/" + null;
						$.ajax(texto, {
							type: 'GET',
							async: false,
							beforeSend: function (xhr) {
								xhr.setRequestHeader("X-CSRF-Token", "Fetch");
							},
							complete: function (xhr) {
								var token = xhr.getResponseHeader("X-CSRF-Token");
								$.ajax(texto, {
									type: 'POST',
									data: ITAB,
									beforeSend: function (xhr) {
										xhr.setRequestHeader('X-CSRF-Token', token);

									},
									success: function (response) {
										console.log(response);
										try {
											var llave = {};
											var vector = [];
											for (var r = 0; r < response.ITAB.length; r++) {
												llave = {};
												if (response.ITAB[r].MSGTYP === "S") {
													llave.type = "Success";
													llave.title = "Mensaje de éxito";
												} else if (response.ITAB[r].MSGTYP === "W") {
													llave.type = "Warning";
													llave.title = "Mensaje de alerta";
												} else {
													llave.type = "Error";
													llave.title = "Mensaje de error";
												}
												llave.id = response.ITAB[r].ID;
												llave.subtitle = response.ITAB[r].MSG;
												vector.push(llave);
											}
											model.setProperty("/ERRORES2", vector);
											sap.ui.core.BusyIndicator.hide();
											this.handleMessageViewPress("PESAJE");

										} catch (err) {
											console.log(err);
											var dialog2 = new sap.m.Dialog({
												title: 'Éxito',
												type: 'Message',
												state: 'Success',
												content: new sap.m.Text({
													text: "Se realizó la creación del Pesaje con éxito."
												}),
												beginButton: new sap.m.Button({
													text: 'Aceptar',
													press: function () {
														this.getView().byId("idTablePesada").getBinding("rows").refresh(true);
														if (this.tipoPesada === "INICIO") {
															this.pressGo("detailPesadaInicial");
														} else if (this.tipoPesada === "FINAL") {
															this.pressGo("detailPesadaFinal");
														} else {
															this.pressGo("detailPesadaReferencial");
														}
														// this.getSplitAppObj().to(this.createId(""));
														//this.busqueda(true);
														dialog2.close();
													}.bind(this)
												}),
												afterClose: function () {
													dialog2.destroy();
												}
											});
											dialog2.open();
										}
										this.getView().setBusy(false);
										this.getView().byId("idGuardarPeso").setEnabled(true);

										console.log("Aqui confirma");
										this.getView().byId("idStepPesado").setValue("0");
										this.getView().byId("idPesoPesado").setValue("0.00");
										this.getView().byId("idComentarioPesaje").setValue("");

										// this.getView().byId("idGuardarPeso").setEnabled(true);
										// this.getView().byId("idGuardarPeso").setEnabled(true);
										// this.getView().byId("idGuardarPeso").setEnabled(true);
										// this.getView().byId("idGuardarPeso").setEnabled(true);
										// this.getView().byId("idGuardarPeso").setEnabled(true);

									}.bind(this),
									error: function (response) {
										console.log(response);
										this.generarMensajeError2(response);
										this.getView().setBusy(false);
										this.getView().byId("idGuardarPeso").setEnabled(true);
									}.bind(this)
								});
							}.bind(this),
							success: function (response) {
								console.log(response);
							},
							error: function (response) {
								console.log(response);
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
								this.getView().byId("idGuardarPeso").setEnabled(true);
							}.bind(this)
						});
					} else {
						var dialog = new sap.m.Dialog({
							title: "Alerta",
							type: "Message",
							icon: "sap-icon://away",
							state: "Warning",
							content: new sap.m.Text({
								text: "La hora de ingreso debe ser menor o igual a la hora de salida."

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();
								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});
						this.getView().byId("idGuardarPeso").setEnabled(true);
						this.getView().setBusy(false);
						dialog.open();
					}
				} else {
					this.getView().byId("idGuardarPeso").setEnabled(true);
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere ingresar/seleccionar todos los campos."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}
			},
			btnInsertarPeso2: function () {
				this.getView().setBusy(true);

				let o_visible_bloque = this.getView().byId("idBloque1").getVisible(); //MM-20250717-0053-MEJORA
				console.log(o_visible_bloque) //MM-20250717-0053-MEJORA
				let o_chk_mercaderia_extranjeria = this.getView().byId("idChkDocMerExt").getSelected(); //MM-20250717-0053-MEJORA
				console.log(o_chk_mercaderia_extranjeria); //MM-20250717-0053-MEJORA

				this.getView().byId("idGuardarPeso2").setEnabled(false);
				var canContinue = true;
				var inputs = [
					this.getView().byId("idPesoPesado5"),
					this.getView().byId("DTP35"),
					this.getView().byId("DTP45")
				];
				var fechas2 = [
					this.getView().byId("DTP35"),
					this.getView().byId("DTP45")
				];
				var selects = [
					// this.getView().byId("idComboUbicacion5"),
					this.getView().byId("idComboUbicacion6")
				];
				if (this.idEscenarioSAP === "7") {
					selects.push(this.getView().byId("idComboAlmAlm"));
					selects.push(this.getView().byId("idComboUbicacion5"));
				} else if (this.idEscenarioSAP === "9") {
					inputs.push(this.getView().byId("idPesoPesado6"));
					selects.push(this.getView().byId("idComboUbicacion5Men"));
				} else {
					inputs.push(this.getView().byId("idPesoPesado6"));
					inputs.push(this.getView().byId("idUbicacionPesPuerto"));

					if (o_visible_bloque && o_chk_mercaderia_extranjeria) { //MM-20250717-0053-MEJORA
						inputs.push(this.getView().byId("idIptDocRelacionado")); //MM-20250717-0053-MEJORA
						inputs.push(this.getView().byId("idIptNumTransporte")); //MM-20250717-0053-MEJORA
						inputs.push(this.getView().byId("idIptNumItem")); //MM-20250717-0053-MEJORA
						let oIndVsc = this.getView().byId("idChkIndVsc").getSelected();
						if (!oIndVsc) {
							inputs.push(this.getView().byId("idIptContenedor")); //MM-20250717-0053-MEJORA
							inputs.push(this.getView().byId("idIptPrecinto")); //MM-20250717-0053-MEJORA
						}

						let oCbxTdl = this.getView().byId("idCbxTipLoc").getSelectedItem()?.getKey(); //MM-20250717-0053-MEJORA
						if (oCbxTdl === "1") {
							selects.push(this.getView().byId("idCbxCodPrt"));
						} else if (oCbxTdl === "2") {
							selects.push(this.getView().byId("idCbxCodArt"));
						}
					}
				}
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
					if (input.getId() === "idPesoPesado5" && canContinue) {
						var valor = parseInt(input.getValue().toString());
						if (valor === 0) {
							input.setValueState("Error");
							canContinue = false;
						}
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});

				if (canContinue) {
					var inputValor = this.getView().byId("idPesoPesado5");
					var valor = parseInt(inputValor.getValue().toString());
					if (valor === 0) {
						inputValor.setValueState("Error");
						canContinue = false;
					}
				}
				if (canContinue) {
					var model = this.getView().getModel();
					var fehca01 = this.getView().byId("DTP35").getDateValue();
					var fehca02 = this.getView().byId("DTP45").getDateValue();
					if (fehca01 > fehca02) {
						canContinue = false;
					}
					if (canContinue) {

						let oIndVsc = ""; //MM-20250717-0053-MEJORA
						let oDocMerExt = ""; //MM-20250717-0053-MEJORA
						let oDocRelacionado = ""; //MM-20250717-0053-MEJORA
						let oNumTransporte = ""; //MM-20250717-0053-MEJORA
						let oNumItem = ""; //MM-20250717-0053-MEJORA
						let oContenedor = ""; //MM-20250717-0053-MEJORA
						let oPrecinto = ""; //MM-20250717-0053-MEJORA
						let oCbxDocRel = ""; //MM-20250717-0053-MEJORA
						let oCbxTipLoc = ""; //MM-20250717-0053-MEJORA
						let oCbxCodPrt = ""; //MM-20250717-0053-MEJORA
						let oCbxCodArt = ""; //MM-20250717-0053-MEJORA

						if (o_visible_bloque && o_chk_mercaderia_extranjeria) { //MM-20250717-0053-MEJORA

							if (this.gDocRelacionado === 1 || this.gNumTransporte === 1/*  || this.gNumItem === 1 */ || this.gContenedor === 1 || this.gPrecinto === 1) {

								this.gDocRelacionado === 1 ? this.getView().byId("idIptDocRelacionado").setValueState("Error") : this.getView().byId("idIptDocRelacionado").setValueState("None")
								this.gNumTransporte === 1 ? this.getView().byId("idIptNumTransporte").setValueState("Error") : this.getView().byId("idIptNumTransporte").setValueState("None")
								this.gNumItem === 1 ? this.getView().byId("idIptNumItem").setValueState("Error") : this.getView().byId("idIptNumItem").setValueState("None")
								this.gContenedor === 1 ? this.getView().byId("idIptContenedor").setValueState("Error") : this.getView().byId("idIptContenedor").setValueState("None")
								this.gPrecinto === 1 ? this.getView().byId("idIptPrecinto").setValueState("Error") : this.getView().byId("idIptPrecinto").setValueState("None")

								var dialog = new sap.m.Dialog({
									title: "Alerta",
									type: "Message",
									state: "Warning",
									content: new sap.m.Text({
										text: "Es necesario completar todos los campos respetando los formatos establecidos."

									}),
									beginButton: new sap.m.Button({
										text: "Aceptar",
										type: "Emphasized",
										press: function () {
											dialog.close();
											dialog.destroy();

										}
									}),
									afterClose: function () {
										dialog.destroy();
									}
								});

								dialog.open();
								this.getView().setBusy(false);
								return;

							} else { //MM-20250717-0053-MEJORA

								oIndVsc = this.getView().byId("idChkIndVsc").getSelected();
								oDocMerExt = this.getView().byId("idChkDocMerExt").getSelected();
								oIndVsc = oIndVsc ? "X" : ""
								oDocMerExt = oDocMerExt ? "X" : ""
								oCbxDocRel = this.getView().byId("idCbxDocRel").getSelectedKey();
								oDocRelacionado = this.getView().byId("idIptDocRelacionado").getValue();
								oNumTransporte = this.getView().byId("idIptNumTransporte").getValue();
								oNumItem = this.getView().byId("idIptNumItem").getValue();
								oContenedor = this.getView().byId("idIptContenedor").getValue();
								oPrecinto = this.getView().byId("idIptPrecinto").getValue();
								oCbxTipLoc = this.getView().byId("idCbxTipLoc").getSelectedItem().getKey();
								if (this.getView().byId("idCbxTipLoc").getSelectedItem().getKey() === "1") {
									oCbxCodPrt = this.getView().byId("idCbxCodPrt").getSelectedItem().getKey();
									oCbxCodArt = "";
								} else if (this.getView().byId("idCbxTipLoc").getSelectedItem().getKey() === "2") {
									oCbxCodPrt = "";
									oCbxCodArt = this.getView().byId("idCbxCodArt").getSelectedItem().getKey();
								}
							}
						}

						if (this.idEscenarioSAP === "7") {
							var ubicacion = this.getView().byId("idComboUbicacion5").getSelectedItem().getKey();
						} else if (this.idEscenarioSAP === "9") {
							var ubicacion = this.getView().byId("idComboUbicacion5Men").getSelectedItem().getKey();
						} else {
							var ubicacion = this.getView().byId("idUbicacionPesPuerto").getValue();
							ubicacion = ubicacion.split(" - ");
							ubicacion = ubicacion[0];
						}
						var destino = this.getView().byId("idComboUbicacion6").getSelectedItem().getKey();

						if (ubicacion !== destino) {
							var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
							var llaveOrdenPeso = {};
							llaveOrdenPeso.MANDT = "";
							llaveOrdenPeso.ID = ordeIngSeleccionado[0].ID;
							llaveOrdenPeso.ID_UBI = ubicacion;
							llaveOrdenPeso.DESTINO = destino;
							var fechaIngreso = this.getView().byId("DTP35").getValue();
							var fechaIngresoSplit = fechaIngreso.split(" - ");
							var fechaSalida = this.getView().byId("DTP45").getValue();
							var fechaSalidaSplit = fechaSalida.split(" - ");
							llaveOrdenPeso.FEC_INGRESO = fechaIngresoSplit[1];
							llaveOrdenPeso.FEC_SALIDA = fechaSalidaSplit[1];
							llaveOrdenPeso.HOR_INGRESO = fechaIngresoSplit[0];
							llaveOrdenPeso.HOR_SALIDA = fechaSalidaSplit[0];

							llaveOrdenPeso.COMENTARIO = this.getView().byId("idComentarioPesaje5").getValue();
							llaveOrdenPeso.ERNAM = "";
							llaveOrdenPeso.ERDAT = "";
							llaveOrdenPeso.ERZET = "";
							llaveOrdenPeso.AENAM = "";
							llaveOrdenPeso.AEDAT = "";
							llaveOrdenPeso.AEZET = "";
							if (this.idEscenarioSAP === "7") {
								llaveOrdenPeso.ORDEN_COMPRA = "";
								llaveOrdenPeso.MATNR = this.getView().byId("idComboAlmAlm").getSelectedItem().getKey();
							} else {
								llaveOrdenPeso.ORDEN_COMPRA = this.getView().byId("idPesoPesado6").getValue();
								llaveOrdenPeso.MATNR = "";
							}
							llaveOrdenPeso.PESO = parseFloat(this.getView().byId("idPesoPesado5").getValue()).toFixed(2);

							llaveOrdenPeso.INDICADOR_VACIO = oIndVsc; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.MERCADERIA_EXT = oDocMerExt; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.DOC_RELACIONADO = oCbxDocRel; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.NUMERO_MC = oDocRelacionado; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.NUMERO_DOC_TRANSPORTE = oNumTransporte; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.NUMERO_CONTENEDOR = oContenedor; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.NUMERO_PRECINTO = oPrecinto; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.NUMERO_ITEM = oNumItem; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.TIPO_LOCACION = oCbxTipLoc; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.CODIGO_PUERTO = oCbxCodPrt; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.CODIGO_AEROPUERTO = oCbxCodArt; //MM-20250717-0053-MEJORA

							var ITAB = [];
							ITAB.push(llaveOrdenPeso);
							console.log(ITAB);
							ITAB = JSON.stringify(ITAB);
							var texto = "/DEV/sap/bc/zsd_sist_desp/" + "PESINIINCRE" + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null +
								"/" +
								null +
								"/" + null +
								"/" + null + "/" + null;
							console.log(texto);
							$.ajax(texto, {
								type: 'GET',
								async: false,
								beforeSend: function (xhr) {
									xhr.setRequestHeader("X-CSRF-Token", "Fetch");
								},
								complete: function (xhr) {
									var token = xhr.getResponseHeader("X-CSRF-Token");
									$.ajax(texto, {
										type: 'POST',
										data: ITAB,
										beforeSend: function (xhr) {
											xhr.setRequestHeader('X-CSRF-Token', token);

										},
										success: function (response) {
											try {
												var llave = {};
												var vector = [];
												for (var r = 0; r < response.ITAB.length; r++) {
													llave = {};
													if (response.ITAB[r].MSGTYP === "S") {
														llave.type = "Success";
														llave.title = "Mensaje de éxito";
													} else if (response.ITAB[r].MSGTYP === "W") {
														llave.type = "Warning";
														llave.title = "Mensaje de alerta";
													} else {
														llave.type = "Error";
														llave.title = "Mensaje de error";
													}
													llave.id = response.ITAB[r].ID;
													llave.subtitle = response.ITAB[r].MSG;
													vector.push(llave);
												}
												model.setProperty("/ERRORES2", vector);
												sap.ui.core.BusyIndicator.hide();
												this.handleMessageViewPress("PUERTO");

											} catch (err) {
												console.log(err);
												var dialog2 = new sap.m.Dialog({
													title: 'Éxito',
													type: 'Message',
													state: 'Success',
													content: new sap.m.Text({
														text: "Se realizó la creación del Pesaje con éxito."
													}),
													beginButton: new sap.m.Button({
														text: 'Aceptar',
														press: function () {
															this.getView().byId("idTableAtrapado2").getBinding("rows").refresh(true);
															this.pressGo("detailPesadoPuerto");
															var combo1 = "idComboVehiBusq01";
															var combo2 = "idComboTransBusq01";
															var combo3 = "idComboConducBusq01";
															var boton = "idFilterBusq01";
															var mensaje = "idFecBusqMensaje01";
															var fechaC = "pickerDespachoBusq01";
															var tabla = "idTableOIBusq01";
															this.busqueda2(combo1, combo2, combo3, boton, mensaje, fechaC, tabla);
															dialog2.close();
														}.bind(this)
													}),
													afterClose: function () {
														dialog2.destroy();
													}
												});
												dialog2.open();
											}
											this.getView().setBusy(false);
											this.getView().byId("idGuardarPeso5").setEnabled(true);
											console.log("Aqui confirma");
											//this.getView().byId("idStepPesado").setValue("0");
											this.getView().byId("idPesoPesado5").setValue("0.00");
											this.getView().byId("idPesoPesado6").setValue("");
											this.getView().byId("idComentarioPesaje5").setValue("");

											// this.getView().byId("idGuardarPeso").setEnabled(true);
											// this.getView().byId("idGuardarPeso").setEnabled(true);
											// this.getView().byId("idGuardarPeso").setEnabled(true);
											// this.getView().byId("idGuardarPeso").setEnabled(true);
											// this.getView().byId("idGuardarPeso").setEnabled(true);

										}.bind(this),
										error: function (response) {
											this.generarMensajeError2(response);
											this.getView().setBusy(false);
											this.getView().byId("idGuardarPeso5").setEnabled(true);
										}.bind(this)
									});
								}.bind(this),
								success: function (response) { },
								error: function (response) {
									this.generarMensajeError2(response);
									this.getView().setBusy(false);
									this.getView().byId("idGuardarPeso5").setEnabled(true);
								}.bind(this)
							});
						} else {
							sap.m.MessageToast.show("La ubicación y el destino no pueden tener el mismo valor.");
							this.getView().setBusy(false);
						}
					} else {
						var dialog = new sap.m.Dialog({
							title: "Alerta",
							type: "Message",
							icon: "sap-icon://away",
							state: "Warning",
							content: new sap.m.Text({
								text: "La hora de ingreso debe ser menor o igual a la hora de salida."

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();
								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});
						this.getView().byId("idGuardarPeso2").setEnabled(true);
						this.getView().setBusy(false);
						dialog.open();
					}
				} else {
					this.getView().byId("idGuardarPeso5").setEnabled(true);
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere seleccionar todos los campos."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}
			},
			btnInsertarPeso2Editar: function () {
				this.getView().setBusy(true);

				let o_visible_bloque = this.getView().byId("idBloque12").getVisible(); //MM-20250717-0053-MEJORA
				console.log(o_visible_bloque) //MM-20250717-0053-MEJORA
				let o_chk_mercaderia_extranjeria = this.getView().byId("idChkDocMerExt2").getSelected(); //MM-20250717-0053-MEJORA
				console.log(o_chk_mercaderia_extranjeria); //MM-20250717-0053-MEJORA

				this.getView().byId("idGuardarPeso5Edit").setEnabled(false);
				var canContinue = true;
				var inputs = [
					this.getView().byId("idPesoPesado5Edit"),
					this.getView().byId("DTP35Edit"),
					this.getView().byId("DTP45Edit")
				];
				var fechas2 = [
					this.getView().byId("DTP35Edit"),
					this.getView().byId("DTP45Edit")
				];
				var selects = [
					// this.getView().byId("idComboUbicacion5"),
					this.getView().byId("idComboUbicacion6Edit")
				];
				if (this.idEscenarioSAP === "7") {
					selects.push(this.getView().byId("idComboAlmAlmEdit"));
					selects.push(this.getView().byId("idComboUbicacion5Edit"));
				} else if (this.idEscenarioSAP === "9") {
					inputs.push(this.getView().byId("idPesoPesado6Edit"));
					selects.push(this.getView().byId("idComboUbicacion5MenEdit"));
				} else {
					inputs.push(this.getView().byId("idPesoPesado6Edit"));
					inputs.push(this.getView().byId("idUbicacionPesPuertoEdit"));

					if (o_visible_bloque && o_chk_mercaderia_extranjeria) { //MM-20250717-0053-MEJORA
						inputs.push(this.getView().byId("idIptDocRelacionado2")); //MM-20250717-0053-MEJORA
						inputs.push(this.getView().byId("idIptNumTransporte2")); //MM-20250717-0053-MEJORA
						inputs.push(this.getView().byId("idIptNumItem2")); //MM-20250717-0053-MEJORA

						let oIndVsc = this.getView().byId("idChkIndVsc2").getSelected();
						if (!oIndVsc) {
							inputs.push(this.getView().byId("idIptContenedor2")); //MM-20250717-0053-MEJORA
							inputs.push(this.getView().byId("idIptPrecinto2")); //MM-20250717-0053-MEJORA
						}

						let oCbxTdl = this.getView().byId("idCbxTipLoc2").getSelectedItem()?.getKey(); //MM-20250717-0053-MEJORA
						if (oCbxTdl === "1") {
							selects.push(this.getView().byId("idCbxCodPrt2"));
						} else if (oCbxTdl === "2") {
							selects.push(this.getView().byId("idCbxCodArt2"));
						}
					}
				}
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
					if (input.getId() === "idPesoPesado5Edit" && canContinue) {
						var valor = parseInt(input.getValue().toString());
						if (valor === 0) {
							input.setValueState("Error");
							canContinue = false;
						}
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});

				if (canContinue) {
					var inputValor = this.getView().byId("idPesoPesado5Edit");
					var valor = parseInt(inputValor.getValue().toString());
					if (valor === 0) {
						inputValor.setValueState("Error");
						canContinue = false;
					}
				}
				if (canContinue) {
					var model = this.getView().getModel();
					var fehca01 = this.getView().byId("DTP35Edit").getDateValue();
					var fehca02 = this.getView().byId("DTP45Edit").getDateValue();
					if (fehca01 > fehca02) {
						canContinue = false;
					}
					if (canContinue) {

						let oIndVsc = ""; //MM-20250717-0053-MEJORA
						let oDocMerExt = ""; //MM-20250717-0053-MEJORA
						let oDocRelacionado = ""; //MM-20250717-0053-MEJORA
						let oNumTransporte = ""; //MM-20250717-0053-MEJORA
						let oNumItem = ""; //MM-20250717-0053-MEJORA
						let oContenedor = ""; //MM-20250717-0053-MEJORA
						let oPrecinto = ""; //MM-20250717-0053-MEJORA
						let oCbxDocRel = ""; //MM-20250717-0053-MEJORA
						let oCbxTipLoc = ""; //MM-20250717-0053-MEJORA
						let oCbxCodPrt = ""; //MM-20250717-0053-MEJORA
						let oCbxCodArt = ""; //MM-20250717-0053-MEJORA

						if (o_visible_bloque && o_chk_mercaderia_extranjeria) { //MM-20250717-0053-MEJORA

							if (this.gDocRelacionado2 === 1 || this.gNumTransporte2 === 1/*  || this.gNumItem2 === 1 */ || this.gContenedor2 === 1 || this.gPrecinto2 === 1) {

								this.gDocRelacionado2 === 1 ? this.getView().byId("idIptDocRelacionado2").setValueState("Error") : this.getView().byId("idIptDocRelacionado2").setValueState("None")
								this.gNumTransporte2 === 1 ? this.getView().byId("idIptNumTransporte2").setValueState("Error") : this.getView().byId("idIptNumTransporte2").setValueState("None")
								this.gNumItem2 === 1 ? this.getView().byId("idIptNumItem2").setValueState("Error") : this.getView().byId("idIptNumItem2").setValueState("None")
								this.gContenedor2 === 1 ? this.getView().byId("idIptContenedor2").setValueState("Error") : this.getView().byId("idIptContenedor2").setValueState("None")
								this.gPrecinto2 === 1 ? this.getView().byId("idIptPrecinto2").setValueState("Error") : this.getView().byId("idIptPrecinto2").setValueState("None")

								var dialog = new sap.m.Dialog({
									title: "Alerta",
									type: "Message",
									state: "Warning",
									content: new sap.m.Text({
										text: "Es necesario completar todos los campos respetando los formatos establecidos."

									}),
									beginButton: new sap.m.Button({
										text: "Aceptar",
										type: "Emphasized",
										press: function () {
											dialog.close();
											dialog.destroy();

										}
									}),
									afterClose: function () {
										dialog.destroy();
									}
								});

								dialog.open();
								this.getView().setBusy(false);
								return;

							} else { //MM-20250717-0053-MEJORA

								oIndVsc = this.getView().byId("idChkIndVsc2").getSelected();
								oDocMerExt = this.getView().byId("idChkDocMerExt2").getSelected();
								oIndVsc = oIndVsc ? "X" : ""
								oDocMerExt = oDocMerExt ? "X" : ""
								oCbxDocRel = this.getView().byId("idCbxDocRel2").getSelectedKey();
								oDocRelacionado = this.getView().byId("idIptDocRelacionado2").getValue();
								oNumTransporte = this.getView().byId("idIptNumTransporte2").getValue();
								oNumItem = this.getView().byId("idIptNumItem2").getValue();
								oContenedor = this.getView().byId("idIptContenedor2").getValue();
								oPrecinto = this.getView().byId("idIptPrecinto2").getValue();
								oCbxTipLoc = this.getView().byId("idCbxTipLoc2").getSelectedItem().getKey();
								if (this.getView().byId("idCbxTipLoc2").getSelectedItem().getKey() === "1") {
									oCbxCodPrt = this.getView().byId("idCbxCodPrt2").getSelectedItem().getKey();
									oCbxCodArt = "";
								} else if (this.getView().byId("idCbxTipLoc2").getSelectedItem().getKey() === "2") {
									oCbxCodPrt = "";
									oCbxCodArt = this.getView().byId("idCbxCodArt2").getSelectedItem().getKey();
								}
							}
						}

						if (this.idEscenarioSAP === "7") {
							var ubicacion = this.getView().byId("idComboUbicacion5Edit").getSelectedItem().getKey();
						} else if (this.idEscenarioSAP === "9") {
							var ubicacion = this.getView().byId("idComboUbicacion5MenEdit").getSelectedItem().getKey();
						} else {
							var ubicacion = this.getView().byId("idUbicacionPesPuertoEdit").getValue();
							ubicacion = ubicacion.split(" - ");
							ubicacion = ubicacion[0];
						}
						var destino = this.getView().byId("idComboUbicacion6Edit").getSelectedItem().getKey();

						if (ubicacion !== destino) {
							var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
							var llaveOrdenPeso = {};
							llaveOrdenPeso.MANDT = "";
							llaveOrdenPeso.ID = ordeIngSeleccionado[0].ID;
							llaveOrdenPeso.ID_UBI = ubicacion;
							llaveOrdenPeso.DESTINO = destino;
							var fechaIngreso = this.getView().byId("DTP35Edit").getValue();
							var fechaIngresoSplit = fechaIngreso.split(" - ");
							var fechaSalida = this.getView().byId("DTP45Edit").getValue();
							var fechaSalidaSplit = fechaSalida.split(" - ");
							llaveOrdenPeso.FEC_INGRESO = fechaIngresoSplit[1];
							llaveOrdenPeso.FEC_SALIDA = fechaSalidaSplit[1];
							llaveOrdenPeso.HOR_INGRESO = fechaIngresoSplit[0];
							llaveOrdenPeso.HOR_SALIDA = fechaSalidaSplit[0];
							llaveOrdenPeso.GUIA = this.guiaGlobal;
							llaveOrdenPeso.COMENTARIO = this.getView().byId("idComentarioPesaje5Edit").getValue();
							llaveOrdenPeso.ERNAM = "";
							llaveOrdenPeso.ERDAT = "";
							llaveOrdenPeso.ERZET = "";
							llaveOrdenPeso.AENAM = "";
							llaveOrdenPeso.AEDAT = "";
							llaveOrdenPeso.AEZET = "";
							if (this.idEscenarioSAP === "7") {
								llaveOrdenPeso.ORDEN_COMPRA = "";
								llaveOrdenPeso.MATNR = this.getView().byId("idComboAlmAlmEdit").getSelectedItem().getKey();
							} else {
								llaveOrdenPeso.ORDEN_COMPRA = this.getView().byId("idPesoPesado6Edit").getValue();
								llaveOrdenPeso.MATNR = "";
							}
							llaveOrdenPeso.PESO = parseFloat(this.getView().byId("idPesoPesado5Edit").getValue()).toFixed(2);

							llaveOrdenPeso.INDICADOR_VACIO = oIndVsc; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.MERCADERIA_EXT = oDocMerExt; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.DOC_RELACIONADO = oCbxDocRel; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.NUMERO_MC = oDocRelacionado; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.NUMERO_DOC_TRANSPORTE = oNumTransporte; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.NUMERO_CONTENEDOR = oContenedor; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.NUMERO_PRECINTO = oPrecinto; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.NUMERO_ITEM = oNumItem; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.TIPO_LOCACION = oCbxTipLoc; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.CODIGO_PUERTO = oCbxCodPrt; //MM-20250717-0053-MEJORA
							llaveOrdenPeso.CODIGO_AEROPUERTO = oCbxCodArt; //MM-20250717-0053-MEJORA

							var ITAB = [];
							ITAB.push(llaveOrdenPeso);
							console.log(ITAB);
							ITAB = JSON.stringify(ITAB);
							var texto = "/DEV/sap/bc/zsd_sist_desp/" + "PESINIINMO" + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null +
								"/" +
								null +
								"/" + null +
								"/" + null + "/" + null;
							console.log(texto);
							$.ajax(texto, {
								type: 'GET',
								async: false,
								beforeSend: function (xhr) {
									xhr.setRequestHeader("X-CSRF-Token", "Fetch");
								},
								complete: function (xhr) {
									var token = xhr.getResponseHeader("X-CSRF-Token");
									$.ajax(texto, {
										type: 'POST',
										data: ITAB,
										beforeSend: function (xhr) {
											xhr.setRequestHeader('X-CSRF-Token', token);

										},
										success: function (response) {
											try {
												console.log(response);
												var llave = {};
												var vector = [];
												for (var r = 0; r < response.ITAB.length; r++) {
													llave = {};
													if (response.ITAB[r].MSGTYP === "S") {
														llave.type = "Success";
														llave.title = "Mensaje de éxito";
													} else if (response.ITAB[r].MSGTYP === "W") {
														llave.type = "Warning";
														llave.title = "Mensaje de alerta";
													} else {
														llave.type = "Error";
														llave.title = "Mensaje de error";
													}
													llave.id = response.ITAB[r].ID;
													llave.subtitle = response.ITAB[r].MSG;
													vector.push(llave);
												}
												model.setProperty("/ERRORES2", vector);
												sap.ui.core.BusyIndicator.hide();
												this.handleMessageViewPress("PUERTO");

											} catch (err) {
												console.log(err);
												var dialog2 = new sap.m.Dialog({
													title: 'Éxito',
													type: 'Message',
													state: 'Success',
													content: new sap.m.Text({
														text: "Se realizó la actualización del Pesaje con éxito."
													}),
													beginButton: new sap.m.Button({
														text: 'Aceptar',
														press: function () {
															this.getView().byId("idTableAtrapado2").getBinding("rows").refresh(true);
															this.pressGo("detailPesadoPuerto");
															// var combo1 = "idComboVehiBusq01";
															// var combo2 = "idComboTransBusq01";
															// var combo3 = "idComboConducBusq01";
															// var boton = "idFilterBusq01";
															// var mensaje = "idFecBusqMensaje01";
															// var fechaC = "pickerDespachoBusq01";
															// var tabla = "idTableOIBusq01";
															// this.busqueda2(combo1, combo2, combo3, boton, mensaje, fechaC, tabla);
															dialog2.close();
														}.bind(this)
													}),
													afterClose: function () {
														dialog2.destroy();
													}
												});
												dialog2.open();
											}
											this.getView().setBusy(false);
											this.getView().byId("idGuardarPeso5Edit").setEnabled(true);

										}.bind(this),
										error: function (response) {
											this.generarMensajeError2(response);
											this.getView().setBusy(false);
											this.getView().byId("idGuardarPeso5Edit").setEnabled(true);
										}.bind(this)
									});
								}.bind(this),
								success: function (response) { },
								error: function (response) {
									this.generarMensajeError2(response);
									this.getView().setBusy(false);
									this.getView().byId("idGuardarPeso5Edit").setEnabled(true);
								}.bind(this)
							});
						} else {
							sap.m.MessageToast.show("La ubicación y el destino no pueden tener el mismo valor.");
							this.getView().setBusy(false);
						}
					} else {
						var dialog = new sap.m.Dialog({
							title: "Alerta",
							type: "Message",
							icon: "sap-icon://away",
							state: "Warning",
							content: new sap.m.Text({
								text: "La hora de ingreso debe ser menor o igual a la hora de salida."

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();
								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});
						this.getView().byId("idGuardarPeso5Edit").setEnabled(true);
						this.getView().setBusy(false);
						dialog.open();
					}
				} else {
					this.getView().byId("idGuardarPeso5Edit").setEnabled(true);
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere seleccionar todos los campos."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}
			},
			btnInsertarLavado: function () {
				this.getView().setBusy(true);
				this.getView().byId("idGuardarLavado").setEnabled(false);
				var canContinue = true;
				var inputs = [
					this.getView().byId("DTP5"),
					this.getView().byId("DTP6"),
					this.getView().byId("DTP7"),
					this.getView().byId("DTP8")
				];
				var fechas2 = [
					this.getView().byId("DTP5"),
					this.getView().byId("DTP6"),
					this.getView().byId("DTP7"),
					this.getView().byId("DTP8")
				];
				var selects = [
					//this.getView().byId("idComboUbicacionLav")
				];
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue) {
					var fehca01 = this.getView().byId("DTP5").getDateValue();
					var fehca02 = this.getView().byId("DTP6").getDateValue();

					var proc01 = this.getView().byId("DTP7").getDateValue();
					var proc02 = this.getView().byId("DTP8").getDateValue();
					if (fehca01 > fehca02 || proc01 > proc02) {
						canContinue = false;
					}
					if (canContinue) {
						var model = this.getView().getModel();

						var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
						var llaveOrdenPeso = {};
						llaveOrdenPeso.MANDT = "";
						llaveOrdenPeso.ID = ordeIngSeleccionado[0].ID;
						llaveOrdenPeso.ID_UBI = this.getView().byId("idComboUbicacionLav").getSelectedItem().getKey();
						var fechaIngreso = this.getView().byId("DTP5").getValue();
						var fechaIngresoSplit = fechaIngreso.split(" - ");
						var fechaSalida = this.getView().byId("DTP6").getValue();
						var fechaSalidaSplit = fechaSalida.split(" - ");
						var fechaInicial = this.getView().byId("DTP7").getValue();
						var fechaInicialSplit = fechaInicial.split(" - ");
						var fechaFin = this.getView().byId("DTP8").getValue();
						var fechaFinSplit = fechaFin.split(" - ");
						llaveOrdenPeso.FEC_INGRESO = fechaIngresoSplit[1];
						llaveOrdenPeso.FEC_SALIDA = fechaSalidaSplit[1];
						llaveOrdenPeso.HOR_INGRESO = fechaIngresoSplit[0];
						llaveOrdenPeso.HOR_SALIDA = fechaSalidaSplit[0];
						llaveOrdenPeso.FEC_INICIO = fechaInicialSplit[1];
						llaveOrdenPeso.FEC_FIN = fechaFinSplit[1];
						llaveOrdenPeso.HOR_INICIO = fechaInicialSplit[0];
						llaveOrdenPeso.HOR_FIN = fechaFinSplit[0];
						if (this.idSeccionSAP === "2" || this.idSeccionSAP === "3") {
							llaveOrdenPeso.CANTIDAD_JABAS = "";
						} else {
							llaveOrdenPeso.CANTIDAD_JABAS = this.getView().byId("idJabas").getValue();
						}
						llaveOrdenPeso.TICKET = this.getView().byId("idTicketLavado").getValue();
						llaveOrdenPeso.COMENTARIO = this.getView().byId("idComentarioLavado").getValue();
						llaveOrdenPeso.ERNAM = "";
						llaveOrdenPeso.ERDAT = "";
						llaveOrdenPeso.ERZET = "";
						llaveOrdenPeso.AENAM = "";
						llaveOrdenPeso.AEDAT = "";
						llaveOrdenPeso.AEZET = "";
						var ITAB = [];
						ITAB.push(llaveOrdenPeso);
						console.log(ITAB);
						ITAB = JSON.stringify(ITAB);

						var texto = "/DEV/sap/bc/zsd_sist_desp/LAVCR/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
							null + "/" +
							null + "/" + null;
						$.ajax(texto, {
							type: 'GET',
							async: false,
							beforeSend: function (xhr) {
								xhr.setRequestHeader("X-CSRF-Token", "Fetch");
							},
							complete: function (xhr) {
								var token = xhr.getResponseHeader("X-CSRF-Token");
								$.ajax(texto, {
									type: 'POST',
									data: ITAB,
									beforeSend: function (xhr) {
										xhr.setRequestHeader('X-CSRF-Token', token);

									},
									success: function (response) {
										try {
											var llave = {};
											var vector = [];
											for (var r = 0; r < response.ITAB.length; r++) {
												llave = {};
												if (response.ITAB[r].MSGTYP === "S") {
													llave.type = "Success";
													llave.title = "Mensaje de éxito";
												} else if (response.ITAB[r].MSGTYP === "W") {
													llave.type = "Warning";
													llave.title = "Mensaje de alerta";
												} else {
													llave.type = "Error";
													llave.title = "Mensaje de error";
												}
												llave.id = response.ITAB[r].ID;
												llave.subtitle = response.ITAB[r].MSG;
												vector.push(llave);
											}
											model.setProperty("/ERRORES2", vector);
											sap.ui.core.BusyIndicator.hide();
											this.handleMessageViewPress("LAVADO");

										} catch (err) {
											console.log(err);
											var dialog2 = new sap.m.Dialog({
												title: 'Éxito',
												type: 'Message',
												state: 'Success',
												content: new sap.m.Text({
													text: "Se realizó la creación del Lavado con éxito."
												}),
												beginButton: new sap.m.Button({
													text: 'Aceptar',
													press: function () {
														this.pressGo("detailLavado");
														dialog2.close();
													}.bind(this)
												}),
												afterClose: function () {
													dialog2.destroy();
												}
											});
											dialog2.open();
										}
										this.getView().setBusy(false);
										this.getView().byId("idGuardarLavado").setEnabled(true);
										this.getView().byId("idComentarioLavado").setValue("");

									}.bind(this),
									error: function (response) {
										this.generarMensajeError2(response);
										this.getView().setBusy(false);
										this.getView().byId("idGuardarLavado").setEnabled(true);
									}.bind(this)
								});
							}.bind(this),
							success: function (response) { },
							error: function (response) {
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
								this.getView().byId("idGuardarLavado").setEnabled(true);
							}.bind(this)
						});
					} else {
						var dialog = new sap.m.Dialog({
							title: "Alerta",
							type: "Message",
							icon: "sap-icon://away",
							state: "Warning",
							content: new sap.m.Text({
								text: "La fecha/hora de ingreso debe ser menor o igual a la fecha/hora de salida."

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();
								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});
						this.getView().byId("idGuardarLavado").setEnabled(true);
						this.getView().setBusy(false);
						dialog.open();
					}
				} else {
					this.getView().byId("idGuardarLavado").setEnabled(true);
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere seleccionar todos los campos."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}
			},
			btnGuardarAtrapado: function () {
				this.getView().setBusy(true);
				this.getView().byId("idGuardarAtrado").setEnabled(false);
				var CAPTURA_DET = [];
				var CAPTURA_CAB = [];
				var ITAB = [];
				var model = this.getView().getModel();
				var orgAtrapadoGranja = model.getProperty("/orgAtrapadoGranja");
				var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
				var llave = {};
				var llaveDet = {};
				var detalle;
				for (var a = 0; a < orgAtrapadoGranja.length; a++) {
					llave = {};
					llave.MANDT = "";
					llave.ID = ordeIngSeleccionado[0].ID;
					llave.ID_UBI = orgAtrapadoGranja[a].GRANJA;
					llave.GUIA = orgAtrapadoGranja[a].DOCUMENTO;
					llave.FEC_INGRESO = orgAtrapadoGranja[a].FEC_INGRESO;
					llave.FEC_SALIDA = orgAtrapadoGranja[a].FEC_SALIDA;
					llave.HOR_INGRESO = orgAtrapadoGranja[a].HORA_INGRESO;
					llave.HOR_SALIDA = orgAtrapadoGranja[a].HORA_SALIDA;
					llave.DESTINO = orgAtrapadoGranja[a].DESTINO;
					if (orgAtrapadoGranja[a].CERRADO) {
						llave.CERRADO = "X";
					} else {
						llave.CERRADO = "";
					}
					llave.COMENTARIO = "";
					llave.ERNAM = "";
					llave.ERDAT = "";
					llave.ERZET = "";
					llave.AENAM = "";
					llave.AEDAT = "";
					llave.AEZET = "";
					llave.PRECINTO = orgAtrapadoGranja[a].PRECINTO;
					CAPTURA_CAB.push(llave);
					for (var d = 0; d < orgAtrapadoGranja[a].DETALLE.length; d++) {
						detalle = orgAtrapadoGranja[a].DETALLE[d];
						llaveDet = {};
						llaveDet.MANDT = "";
						llaveDet.ID = ordeIngSeleccionado[0].ID;
						llaveDet.ID_UBI = orgAtrapadoGranja[a].GRANJA;
						llaveDet.CORRELATIVO = detalle.ID;
						llaveDet.GALPON = detalle.GALPON;
						llaveDet.MATNR = detalle.PRODUCTO;
						llaveDet.LOTE_MTECH = detalle.LOTE;
						llaveDet.LIFNR_CAP = detalle.LIFNR_CAP.toString();
						llaveDet.FEC_INICIO = detalle.PROINICIOFEC;
						llaveDet.FEC_FINAL = detalle.PROFINALFEC;
						llaveDet.HOR_INICIO = detalle.PROINICIOHOUR;
						llaveDet.HOR_FINAL = detalle.PROFINALHOUR;
						if (this.idSeccionSAP !== "2") {
							llaveDet.TOTAL_JABAS_M = detalle.CANTJABMACHO.toString();
							llaveDet.TOTAL_JABAS_H = detalle.CANTJABHEMBRA.toString();

							llaveDet.UND_JABA_M = detalle.POLLJABMACHO.toString();
							llaveDet.UND_JABA_H = detalle.POLLJABHEMBRA.toString();

							llaveDet.PESO_PROM_M = detalle.PESOPROMMACHO.toString();
							llaveDet.PESO_PROM_H = detalle.PESOPROMHEMBRA.toString();
							llaveDet.CORRAL = detalle.CORRAL.toString();
						} else {
							llaveDet.DESTINO = orgAtrapadoGranja[a].DESTINO;
							llaveDet.CANT_ANIMALES = detalle.CANTCERDO.toString();
							llaveDet.PESO_REF = detalle.PESO_REF.toString();
						}
						CAPTURA_DET.push(llaveDet);
					}

				}
				var llave_total = {};
				llave_total.CAPTURA_DET = CAPTURA_DET;
				llave_total.CAPTURA_CAB = CAPTURA_CAB;
				ITAB.push(llave_total);
				console.log(ITAB);
				ITAB = JSON.stringify(ITAB);
				var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVCR/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
					null + "/" +
					null + "/" + null;
				console.log(texto);
				$.ajax(texto, {
					type: 'GET',
					async: false,
					beforeSend: function (xhr) {
						xhr.setRequestHeader("X-CSRF-Token", "Fetch");
					},
					complete: function (xhr) {
						var token = xhr.getResponseHeader("X-CSRF-Token");
						$.ajax(texto, {
							type: 'POST',
							data: ITAB,
							beforeSend: function (xhr) {
								xhr.setRequestHeader('X-CSRF-Token', token);

							},
							success: function (response) {
								try {
									var llave = {};
									var vector = [];
									for (var r = 0; r < response.ITAB.length; r++) {
										llave = {};
										if (response.ITAB[r].MSGTYP === "S") {
											llave.type = "Success";
											llave.title = "Mensaje de éxito";
										} else if (response.ITAB[r].MSGTYP === "W") {
											llave.type = "Warning";
											llave.title = "Mensaje de alerta";
										} else {
											llave.type = "Error";
											llave.title = "Mensaje de error";
										}
										llave.id = response.ITAB[r].ID;
										llave.subtitle = response.ITAB[r].MSG;
										vector.push(llave);
									}
									model.setProperty("/ERRORES2", vector);
									sap.ui.core.BusyIndicator.hide();
									this.handleMessageViewPress("ATRAPADO");

								} catch (err) {
									console.log(err);
									var dialog2 = new sap.m.Dialog({
										title: 'Éxito',
										type: 'Message',
										state: 'Success',
										content: new sap.m.Text({
											text: "Se guardó el Atrapado con éxito."
										}),
										beginButton: new sap.m.Button({
											text: 'Aceptar',
											press: function () {
												this.pressGo("detailAtrapado");
												// this.getSplitAppObj().to(this.createId(""));
												//this.busqueda(true);
												dialog2.close();
											}.bind(this)
										}),
										afterClose: function () {
											dialog2.destroy();
										}
									});
									dialog2.open();
								}
								this.getView().setBusy(false);
								this.getView().byId("idGuardarAtrado").setEnabled(true);
							}.bind(this),
							error: function (response) {
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
								this.getView().byId("idGuardarAtrado").setEnabled(true);
							}.bind(this)
						});
					}.bind(this),
					success: function (response) { },
					error: function (response) {
						this.generarMensajeError2(response);
						this.getView().setBusy(false);
						this.getView().byId("idGuardarAtrado").setEnabled(true);
					}.bind(this)
				});

			},
			btnGuardarAtrapado2: function () {
				this.getView().setBusy(true);
				this.getView().byId("idGuardarAtrado2").setEnabled(false);
				var CAPTURA_DET = [];
				var CAPTURA_CAB = [];
				var ITAB = [];
				var model = this.getView().getModel();
				var orgAtrapadoGranja = model.getProperty("/orgAtrapadoGranja");
				var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
				console.log(ordeIngSeleccionado);
				console.log(orgAtrapadoGranja);
				var llave = {};
				var llaveDet = {};
				var detalle;
				var idFinal = "";
				for (var a = 0; a < orgAtrapadoGranja.length; a++) {
					llave = {};
					llave.MANDT = "";
					llave.ID = ordeIngSeleccionado[0].ID;

					idFinal = ordeIngSeleccionado[0].ID;
					llave.ID_UBI = orgAtrapadoGranja[a].GRANJA;
					llave.GUIA = orgAtrapadoGranja[a].DOCUMENTO;
					llave.FEC_INGRESO = orgAtrapadoGranja[a].FEC_INGRESO;
					llave.FEC_SALIDA = orgAtrapadoGranja[a].FEC_SALIDA;
					llave.HOR_INGRESO = orgAtrapadoGranja[a].HORA_INGRESO;
					llave.HOR_SALIDA = orgAtrapadoGranja[a].HORA_SALIDA;
					llave.DESTINO = orgAtrapadoGranja[a].DESTINO;
					if (orgAtrapadoGranja[a].CERRADO) {
						llave.CERRADO = "X";
					} else {
						llave.CERRADO = "";
					}
					llave.COMENTARIO = "";
					llave.ERNAM = "";
					llave.ERDAT = "";
					llave.ERZET = "";
					llave.AENAM = "";
					llave.AEDAT = "";
					llave.AEZET = "";
					llave.PRECINTO = orgAtrapadoGranja[a].PRECINTO;
					CAPTURA_CAB.push(llave);
					for (var d = 0; d < orgAtrapadoGranja[a].DETALLE.length; d++) {
						detalle = orgAtrapadoGranja[a].DETALLE[d];
						console.log(detalle);
						llaveDet = {};
						llaveDet.MANDT = "";
						llaveDet.ID = ordeIngSeleccionado[0].ID;
						llaveDet.CORRELATIVO = detalle.ID;
						llaveDet.ID_UBI = orgAtrapadoGranja[a].GRANJA;
						llaveDet.GALPON = detalle.GALPON;
						llaveDet.MATNR = detalle.PRODUCTO;
						llaveDet.LOTE_MTECH = detalle.LOTE;
						llaveDet.LIFNR_CAP = detalle.LIFNR_CAP.toString();
						llaveDet.FEC_INICIO = detalle.PROINICIOFEC;
						llaveDet.FEC_FINAL = detalle.PROFINALFEC;
						llaveDet.HOR_INICIO = detalle.PROINICIOHOUR;
						llaveDet.HOR_FINAL = detalle.PROFINALHOUR;
						if (this.idSeccionSAP !== "2") {
							llaveDet.TOTAL_JABAS_M = detalle.CANTJABMACHO.toString();
							llaveDet.TOTAL_JABAS_H = detalle.CANTJABHEMBRA.toString();

							llaveDet.UND_JABA_M = detalle.POLLJABMACHO.toString();
							llaveDet.UND_JABA_H = detalle.POLLJABHEMBRA.toString();

							llaveDet.PESO_PROM_M = detalle.PESOPROMMACHO.toString();
							llaveDet.PESO_PROM_H = detalle.PESOPROMHEMBRA.toString();
							llaveDet.CORRAL = detalle.CORRAL.toString();
						} else {
							llaveDet.DESTINO = orgAtrapadoGranja[a].DESTINO;
							llaveDet.CANT_ANIMALES = detalle.CANTCERDO.toString();
							llaveDet.PESO_REF = detalle.PESO_REF.toString();
						}
						CAPTURA_DET.push(llaveDet);
					}

				}
				var llave_total = {};
				llave_total.CAPTURA_DET = CAPTURA_DET;
				llave_total.CAPTURA_CAB = CAPTURA_CAB;
				ITAB.push(llave_total);
				console.log(ITAB);
				ITAB = JSON.stringify(ITAB);
				var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVMO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + idFinal + "/" + null +
					"/" +
					null + "/" +
					null + "/" + null;
				$.ajax(texto, {
					type: 'GET',
					async: false,
					beforeSend: function (xhr) {
						xhr.setRequestHeader("X-CSRF-Token", "Fetch");
					},
					complete: function (xhr) {
						var token = xhr.getResponseHeader("X-CSRF-Token");
						$.ajax(texto, {
							type: 'POST',
							data: ITAB,
							beforeSend: function (xhr) {
								xhr.setRequestHeader('X-CSRF-Token', token);
							},
							success: function (response) {
								try {
									var llave = {};
									var vector = [];
									for (var r = 0; r < response.ITAB.length; r++) {
										llave = {};
										if (response.ITAB[r].MSGTYP === "S") {
											llave.type = "Success";
											llave.title = "Mensaje de éxito";
										} else if (response.ITAB[r].MSGTYP === "W") {
											llave.type = "Warning";
											llave.title = "Mensaje de alerta";
										} else {
											llave.type = "Error";
											llave.title = "Mensaje de error";
										}
										llave.id = response.ITAB[r].ID;
										llave.subtitle = response.ITAB[r].MSG;
										vector.push(llave);
									}
									model.setProperty("/ERRORES2", vector);
									sap.ui.core.BusyIndicator.hide();
									this.handleMessageViewPress("ATRAPADO");

								} catch (err) {
									console.log(err);
									var dialog2 = new sap.m.Dialog({
										title: 'Éxito',
										type: 'Message',
										state: 'Success',
										content: new sap.m.Text({
											text: "Se actualizó el Atrapado con éxito."
										}),
										beginButton: new sap.m.Button({
											text: 'Aceptar',
											press: function () {
												this.pressGo("detailAtrapado");
												// this.getSplitAppObj().to(this.createId(""));
												//this.busqueda(true);
												dialog2.close();
											}.bind(this)
										}),
										afterClose: function () {
											dialog2.destroy();
										}
									});
									dialog2.open();
								}
								this.getView().setBusy(false);
								this.getView().byId("idGuardarAtrado2").setEnabled(true);
							}.bind(this),
							error: function (response) {
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
								this.getView().byId("idGuardarAtrado2").setEnabled(true);
							}.bind(this)
						});
					}.bind(this),
					success: function (response) { },
					error: function (response) {
						// console.log("ERRRORR AJAX");
						// this.generarMensajeError2(response);
						this.getView().setBusy(false);
						this.getView().byId("idGuardarAtrado2").setEnabled(true);
					}.bind(this)
				});

			},
			btnGuardarJaba: function () {
				var realizar = true;
				if (this.idEscenarioSAP === "3") {
					this.getView().setBusy(true);
					this.getView().byId("idGuardarJaba").setEnabled(false);
					var ZTSD_PES_ACO_CAB = [];
					var ZTSD_PES_ACO_DET = [];
					var ZTSD_PES_ACO_POS = [];
					var ITAB = [];
					var model = this.getView().getModel();
					var orgJabasGranja = model.getProperty("/orgJabasGranja");
					console.log(orgJabasGranja);
					var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
					var llave = {};
					var llaveDet = {};
					var llavePos = {};
					var detalle;
					for (var a = 0; a < orgJabasGranja.length; a++) {
						llave = {};
						llave.MANDT = "";
						llave.ID = ordeIngSeleccionado[0].ID;
						llave.ID_UBI = orgJabasGranja[a].GRANJA;
						llave.GUIA = orgJabasGranja[a].DOCUMENTO;
						llave.KUNNR = orgJabasGranja[a].CLIENTE;
						llave.FEC_INGRESO = orgJabasGranja[a].FEC_INGRESO;
						llave.FEC_SALIDA = orgJabasGranja[a].FEC_SALIDA;
						llave.HOR_INGRESO = orgJabasGranja[a].HORA_INGRESO;
						llave.PESO_ENVASE = orgJabasGranja[a].PESO_PROM;
						llave.HOR_SALIDA = orgJabasGranja[a].HORA_SALIDA;
						//.DESTINO = orgJabasGranja[a].DESTINO;
						if (orgJabasGranja[a].DESTINO === undefined || orgJabasGranja[a].DESTINO === null) {
							llave.DESTINO = "";
						} else {
							llave.DESTINO = orgJabasGranja[a].DESTINO;
						}
						if (orgJabasGranja[a].CERRADO) {
							llave.CERRADO = "X";
						} else {
							llave.CERRADO = "";
						}
						llave.COMENTARIO = "";
						llave.ERNAM = "";
						llave.ERDAT = "";
						llave.ERZET = "";
						llave.AENAM = "";
						llave.AEDAT = "";
						llave.AEZET = "";
						ZTSD_PES_ACO_CAB.push(llave);
						for (var d = 0; d < orgJabasGranja[a].DETALLE.length; d++) {
							detalle = orgJabasGranja[a].DETALLE[d];
							llaveDet = {};
							llaveDet.MANDT = "";
							llaveDet.ID = ordeIngSeleccionado[0].ID;
							llaveDet.ID_UBI = orgJabasGranja[a].GRANJA;
							//llaveDet.KUNNR = orgJabasGranja[a].CLIENTE;
							llaveDet.CORRELATIVO = detalle.ID;
							llaveDet.GALPON = detalle.GALPON;
							llaveDet.MATNR = detalle.PRODUCTO;
							if (detalle.LOTE === undefined || detalle.LOTE === null) {
								llaveDet.LOTE_MTECH = "";
							} else {
								llaveDet.LOTE_MTECH = detalle.LOTE;
							}
							if (detalle.LIFNR_CAP === undefined || detalle.LIFNR_CAP === null) {
								llaveDet.LIFNR_CAP = "";
							} else {
								llaveDet.LIFNR_CAP = detalle.LIFNR_CAP;
							}
							llaveDet.FEC_INICIO = detalle.PROINICIOFEC;
							llaveDet.FEC_FINAL = detalle.PROFINALFEC;
							llaveDet.HOR_INICIO = detalle.PROINICIOHOUR;
							llaveDet.HOR_FINAL = detalle.PROFINALHOUR;
							if (this.idSeccionSAP !== "3") {
								llaveDet.CORRAL = detalle.CORRAL;
							}
							llaveDet.TOTAL_JABAS = detalle.CANTJABAS.toString();
							llaveDet.TOTAL_POLLOS = detalle.CANTTOTAL.toString();
							llaveDet.UND_JABA_P = detalle.POLLOJABA.toString();
							if (this.idSeccionSAP !== "3") {
								llaveDet.UND_SEXO = detalle.SEXO.toString();
							}
							if (this.idSeccionSAP === "3") {
								llaveDet.DESCARTE = detalle.DESCARTE.toString();
							}
							llaveDet.PESO_PROM = detalle.PESOPOLLO.toString();
							if (detalle.ESTADO !== "Completo") {
								realizar = false;
							}
							ZTSD_PES_ACO_DET.push(llaveDet);
							for (var p = 0; p < detalle.PESAJE.length; p++) {
								llavePos = {};
								llavePos.MANDT = "";
								llavePos.KUNNR = orgJabasGranja[a].CLIENTE;
								llavePos.ID = ordeIngSeleccionado[0].ID;
								llavePos.ID_UBI = orgJabasGranja[a].GRANJA;
								llavePos.GALPON = detalle.GALPON;
								llavePos.MATNR = detalle.PRODUCTO;
								if (this.idSeccionSAP !== "3") {
									llavePos.UND_SEXO = detalle.SEXO.toString();
								}
								llavePos.CORREL = detalle.PESAJE[p].POS;
								// llavePos.CORRELATIVO = detalle.PESAJE[p].ID;
								llavePos.CORRELATIVO = detalle.ID;
								// llavePos.LIFNR_CAP = "";
								// llavePos.LOTE_MTECH = detalle.LOTE;
								// llavePos.FEC_INICIO = detalle.PROINICIOFEC;
								// llavePos.FEC_FINAL = detalle.PROFINALFEC;
								// llavePos.POSI = detalle.PESAJE[p].POS;
								// llavePos.PESAJE = detalle.PESAJE[p].VALOR;
								llavePos.PESO = detalle.PESAJE[p].VALOR;
								llavePos.AVES_PESADA = detalle.PESAJE[p].TOTALPESADA;
								llavePos.JABAS_PESADA = detalle.PESAJE[p].CANT_JABAS;
								llavePos.PESO_PROM = detalle.PESAJE[p].PESO_PROM;
								llavePos.UND_JABA_P = (detalle.PESAJE[p].TOTALPESADA / detalle.PESAJE[p].CANT_JABAS);
								llavePos.CANT_JABAS = detalle.PESAJE[p].CANT_JABAS;

								ZTSD_PES_ACO_POS.push(llavePos);

							}
						}

					}
					var llave_total = {};
					llave_total.pesajeacopio_cab = ZTSD_PES_ACO_CAB;
					llave_total.pesajeacopio_det = ZTSD_PES_ACO_DET;
					llave_total.pesajeacopio_pos = ZTSD_PES_ACO_POS;
					ITAB.push(llave_total);
					if (realizar) {
						ITAB = JSON.stringify(ITAB);
						var texto = "/DEV/sap/bc/zsd_sist_desp/PESACCR/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
							null + "/" +
							null + "/" + null;
						$.ajax(texto, {
							type: 'GET',
							async: false,
							beforeSend: function (xhr) {
								xhr.setRequestHeader("X-CSRF-Token", "Fetch");
							},
							complete: function (xhr) {
								var token = xhr.getResponseHeader("X-CSRF-Token");
								$.ajax(texto, {
									type: 'POST',
									data: ITAB,
									beforeSend: function (xhr) {
										xhr.setRequestHeader('X-CSRF-Token', token);

									},
									success: function (response) {
										try {
											var llave = {};
											var vector = [];
											for (var r = 0; r < response.ITAB.length; r++) {
												llave = {};
												if (response.ITAB[r].MSGTYP === "S") {
													llave.type = "Success";
													llave.title = "Mensaje de éxito";
												} else if (response.ITAB[r].MSGTYP === "W") {
													llave.type = "Warning";
													llave.title = "Mensaje de alerta";
												} else {
													llave.type = "Error";
													llave.title = "Mensaje de error";
												}
												llave.id = response.ITAB[r].ID;
												llave.subtitle = response.ITAB[r].MSG;
												vector.push(llave);
											}
											model.setProperty("/ERRORES2", vector);
											sap.ui.core.BusyIndicator.hide();
											this.handleMessageViewPress("JABA");

										} catch (err) {
											console.log(err);
											var dialog2 = new sap.m.Dialog({
												title: 'Éxito',
												type: 'Message',
												state: 'Success',
												content: new sap.m.Text({
													text: "Se guardó el Pesado por Jabas con éxito."
												}),
												beginButton: new sap.m.Button({
													text: 'Aceptar',
													press: function () {
														this.pressGo("detailJabas");
														// this.getSplitAppObj().to(this.createId(""));
														//this.busqueda(true);
														dialog2.close();
													}.bind(this)
												}),
												afterClose: function () {
													dialog2.destroy();
												}
											});
											dialog2.open();
										}
										this.getView().setBusy(false);
										this.getView().byId("idGuardarJaba").setEnabled(true);
									}.bind(this),
									error: function (response) {
										console.log(response);
										this.generarMensajeError2(response);
										this.getView().setBusy(false);
										this.getView().byId("idGuardarJaba").setEnabled(true);
									}.bind(this)
								});
							}.bind(this),
							success: function (response) { },
							error: function (response) {
								console.log(response);
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
								this.getView().byId("idGuardarJaba").setEnabled(true);
							}.bind(this)
						});
					} else {
						var dialog = new sap.m.Dialog({
							title: "Alerta",
							type: "Message",
							state: "Warning",
							content: new sap.m.Text({
								text: "Se requiere completar todos los pesajes de galpón agregados."

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();

								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});
						dialog.open();
						this.getView().setBusy(false);
						this.getView().byId("idGuardarJaba").setEnabled(true);
					}
				} else {
					console.log("LLEGO AL ESLSE");
					this.getView().setBusy(true);
					this.getView().byId("idGuardarJaba").setEnabled(false);
					var ZTSD_PES_JAB_CAB = [];
					var ZTSD_PES_JAB_DET = [];
					var ZTSD_PES_JAB_POS = [];
					var ZTSD_PES_JAB_VAC = [];
					var ITAB = [];
					var model = this.getView().getModel();
					var orgJabasGranja = model.getProperty("/orgJabasGranja");
					console.log(orgJabasGranja);
					var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
					var llave = {};
					var llaveDet = {};
					var llavePes = {};
					var llavePos = {};
					var detalle;
					var pesoJaba;
					for (var a = 0; a < orgJabasGranja.length; a++) {
						llave = {};
						llave.MANDT = "";
						llave.ID = ordeIngSeleccionado[0].ID;
						llave.PESO_ENVASE = orgJabasGranja[a].PESO_PROM;
						llave.ID_UBI = orgJabasGranja[a].GRANJA;
						llave.GUIA = orgJabasGranja[a].DOCUMENTO;
						llave.FEC_INGRESO = orgJabasGranja[a].FEC_INGRESO;
						llave.FEC_SALIDA = orgJabasGranja[a].FEC_SALIDA;
						llave.HOR_INGRESO = orgJabasGranja[a].HORA_INGRESO;
						llave.HOR_SALIDA = orgJabasGranja[a].HORA_SALIDA;
						if (orgJabasGranja[a].DESTINO === undefined || orgJabasGranja[a].DESTINO === null) {
							llave.DESTINO = "";
						} else {
							llave.DESTINO = orgJabasGranja[a].DESTINO;
						}
						if (orgJabasGranja[a].CERRADO) {
							llave.CERRADO = "X";
						} else {
							llave.CERRADO = "";
						}
						llave.COMENTARIO = "";
						llave.ERNAM = "";
						llave.ERDAT = "";
						llave.ERZET = "";
						llave.AENAM = "";
						llave.AEDAT = "";
						llave.AEZET = "";
						ZTSD_PES_JAB_CAB.push(llave);
						for (var d = 0; d < orgJabasGranja[a].DETALLE.length; d++) {
							detalle = orgJabasGranja[a].DETALLE[d];
							llaveDet = {};
							llaveDet.MANDT = "";
							llaveDet.ID = ordeIngSeleccionado[0].ID;
							llaveDet.ID_UBI = orgJabasGranja[a].GRANJA;
							llaveDet.GALPON = detalle.GALPON;
							llaveDet.MATNR = detalle.PRODUCTO;
							if (detalle.LOTE === undefined || detalle.LOTE === null) {
								llaveDet.LOTE_MTECH = "";
							} else {
								llaveDet.LOTE_MTECH = detalle.LOTE;
							}
							if (detalle.LIFNR_CAP === undefined || detalle.LIFNR_CAP === null) {
								llaveDet.LIFNR_CAP = "";
							} else {
								llaveDet.LIFNR_CAP = detalle.LIFNR_CAP;
							}
							llaveDet.FEC_INICIO = detalle.PROINICIOFEC;
							llaveDet.CORRELATIVO = detalle.ID;
							llaveDet.FEC_FINAL = detalle.PROFINALFEC;
							llaveDet.HOR_INICIO = detalle.PROINICIOHOUR;
							llaveDet.HOR_FINAL = detalle.PROFINALHOUR;
							if (this.idSeccionSAP !== "3") {
								llaveDet.CORRAL = detalle.CORRAL;
							}
							llaveDet.TOTAL_JABAS = detalle.CANTJABAS.toString();
							llaveDet.TOTAL_POLLOS = detalle.CANTTOTAL.toString();
							llaveDet.UND_JABA_P = detalle.POLLOJABA.toString();
							if (this.idSeccionSAP !== "3") {
								llaveDet.UND_SEXO = detalle.SEXO.toString();
							}
							if (this.idSeccionSAP === "3") {
								llaveDet.DESCARTE = detalle.DESCARTE.toString();
							}
							llaveDet.PESO_PROM = detalle.PESOPOLLO.toString();
							if (detalle.ESTADO !== "Completo") {
								realizar = false;
							}
							ZTSD_PES_JAB_DET.push(llaveDet);
							for (var p = 0; p < detalle.PESAJE.length; p++) {
								llavePos = {};
								llavePos.MANDT = "";
								llavePos.ID = ordeIngSeleccionado[0].ID;
								llavePos.ID_UBI = orgJabasGranja[a].GRANJA;
								llavePos.GALPON = detalle.GALPON;
								llavePos.MATNR = detalle.PRODUCTO;
								if (this.idSeccionSAP !== "3") {
									llavePos.UND_SEXO = detalle.SEXO.toString();
								}
								llavePos.LIFNR_CAP = "";
								if (this.idSeccionSAP !== "3") {
									llavePos.CORRAL = detalle.CORRAL;
								}
								llavePos.LOTE_MTECH = detalle.LOTE;
								// llavePos.CORRELATIVO = detalle.PESAJE[p].ID;
								llavePos.CORRELATIVO = detalle.ID;
								llavePos.FEC_INICIO = detalle.PROINICIOFEC;
								llavePos.FEC_FINAL = detalle.PROFINALFEC;
								llavePos.POSI = detalle.PESAJE[p].POS;
								llavePos.PESAJE = detalle.PESAJE[p].VALOR;
								llavePos.CANT_JABAS = detalle.PESAJE[p].CANT_JABAS;
								llavePos.PESO_PROM = detalle.PESAJE[p].PESO_PROM;
								llavePos.UND_JABA_P = detalle.PESAJE[p].UND_JABA_P;
								ZTSD_PES_JAB_POS.push(llavePos);
							}
						}
						for (var pe = 0; pe < orgJabasGranja[a].PESOPROMJABA.length; pe++) {
							pesoJaba = orgJabasGranja[a].PESOPROMJABA[pe];
							llavePes = {};
							llavePes.ID = ordeIngSeleccionado[0].ID;
							llavePes.ID_UBI = orgJabasGranja[a].GRANJA;
							llavePes.CORRELATIVO = pesoJaba.CORRELATIVO;
							llavePes.PESO = pesoJaba.PESO;
							llavePes.CANT_JABAS_VAC = pesoJaba.JABA;
							ZTSD_PES_JAB_VAC.push(llavePes);
						}
					}
					if (realizar) {
						var llave_total = {};
						llave_total.pesajejaba_cab = ZTSD_PES_JAB_CAB;
						llave_total.pesajejaba_det = ZTSD_PES_JAB_DET;
						llave_total.pesajejaba_pos = ZTSD_PES_JAB_POS;
						llave_total.pesajejaba_vac = ZTSD_PES_JAB_VAC;
						ITAB.push(llave_total);
						console.log(ITAB);
						ITAB = JSON.stringify(ITAB);
						var texto = "/DEV/sap/bc/zsd_sist_desp/PESJABCR/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null +
							"/" +
							null + "/" +
							null + "/" + null;
						this.getView().setBusy(false);
						$.ajax(texto, {
							type: 'GET',
							async: false,
							beforeSend: function (xhr) {
								xhr.setRequestHeader("X-CSRF-Token", "Fetch");
							},
							complete: function (xhr) {
								var token = xhr.getResponseHeader("X-CSRF-Token");
								$.ajax(texto, {
									type: 'POST',
									data: ITAB,
									beforeSend: function (xhr) {
										xhr.setRequestHeader('X-CSRF-Token', token);

									},
									success: function (response) {
										try {
											var llave = {};
											var vector = [];
											for (var r = 0; r < response.ITAB.length; r++) {
												llave = {};
												if (response.ITAB[r].MSGTYP === "S") {
													llave.type = "Success";
													llave.title = "Mensaje de éxito";
												} else if (response.ITAB[r].MSGTYP === "W") {
													llave.type = "Warning";
													llave.title = "Mensaje de alerta";
												} else {
													llave.type = "Error";
													llave.title = "Mensaje de error";
												}
												llave.id = response.ITAB[r].ID;
												llave.subtitle = response.ITAB[r].MSG;
												vector.push(llave);
											}
											model.setProperty("/ERRORES2", vector);
											sap.ui.core.BusyIndicator.hide();
											this.handleMessageViewPress("JABA");

										} catch (err) {
											console.log(err);
											var dialog2 = new sap.m.Dialog({
												title: 'Éxito',
												type: 'Message',
												state: 'Success',
												content: new sap.m.Text({
													text: "Se guardó el Pesado por Jabas con éxito."
												}),
												beginButton: new sap.m.Button({
													text: 'Aceptar',
													press: function () {
														this.pressGo("detailJabas");
														this.getView().byId("idPesoPromJaba").setValue("");
														// this.getSplitAppObj().to(this.createId(""));
														//this.busqueda(true);
														dialog2.close();
													}.bind(this)
												}),
												afterClose: function () {
													dialog2.destroy();
												}
											});
											dialog2.open();
										}
										this.getView().byId("idPesoPromJaba").setValue("");
										this.getView().setBusy(false);
										this.getView().byId("idGuardarJaba").setEnabled(true);
									}.bind(this),
									error: function (response) {
										this.generarMensajeError2(response);
										this.getView().setBusy(false);
										this.getView().byId("idGuardarJaba").setEnabled(true);
									}.bind(this)
								});
							}.bind(this),
							success: function (response) { },
							error: function (response) {
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
								this.getView().byId("idGuardarJaba").setEnabled(true);
							}.bind(this)
						});
					} else {
						var dialog = new sap.m.Dialog({
							title: "Alerta",
							type: "Message",
							state: "Warning",
							content: new sap.m.Text({
								text: "Se requiere completar todos los pesajes de galpón agregados."

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();

								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});
						dialog.open();
						this.getView().setBusy(false);
						this.getView().byId("idGuardarJaba").setEnabled(true);
					}
				}
			},
			idGuardarJaba01: function () {
				var realizar = true;
				if (this.idEscenarioSAP === "3") {
					console.log("QUE PASO AMIGUITO");
					this.getView().setBusy(true);
					this.getView().byId("idGuardarJaba01").setEnabled(false);
					var ZTSD_PES_ACO_CAB = [];
					var ZTSD_PES_ACO_DET = [];
					var ZTSD_PES_ACO_POS = [];
					var ITAB = [];
					var model = this.getView().getModel();
					var orgJabasGranja = model.getProperty("/orgJabasGranja");
					console.log(orgJabasGranja);
					var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
					var llave = {};
					var llaveDet = {};
					var llavePos = {};
					var detalle;
					for (var a = 0; a < orgJabasGranja.length; a++) {
						llave = {};
						llave.MANDT = "";
						llave.ID = ordeIngSeleccionado[0].ID;
						llave.ID_UBI = orgJabasGranja[a].GRANJA;
						llave.GUIA = orgJabasGranja[a].DOCUMENTO;
						llave.KUNNR = orgJabasGranja[a].CLIENTE;
						llave.FEC_INGRESO = orgJabasGranja[a].FEC_INGRESO;
						llave.FEC_SALIDA = orgJabasGranja[a].FEC_SALIDA;
						llave.HOR_INGRESO = orgJabasGranja[a].HOR_INGRESO;
						llave.PESO_ENVASE = orgJabasGranja[a].PESO_PROM;
						llave.HOR_SALIDA = orgJabasGranja[a].HOR_SALIDA;
						//.DESTINO = orgJabasGranja[a].DESTINO;
						if (orgJabasGranja[a].CERRADO) {
							llave.CERRADO = "X";
						} else {
							llave.CERRADO = "";
						}
						llave.COMENTARIO = "";
						llave.ERNAM = orgJabasGranja[a].ERNAM;
						llave.ERDAT = orgJabasGranja[a].ERDAT;
						llave.ERZET = orgJabasGranja[a].ERZET;
						llave.AENAM = orgJabasGranja[a].AENAM;
						llave.AEDAT = orgJabasGranja[a].AEDAT;
						llave.AEZET = orgJabasGranja[a].AEZET;
						ZTSD_PES_ACO_CAB.push(llave);
						for (var d = 0; d < orgJabasGranja[a].DETALLE.length; d++) {
							detalle = orgJabasGranja[a].DETALLE[d];
							llaveDet = {};
							llaveDet.MANDT = "";
							llaveDet.ID = ordeIngSeleccionado[0].ID;
							llaveDet.ID_UBI = orgJabasGranja[a].GRANJA;
							//llaveDet.KUNNR = orgJabasGranja[a].CLIENTE;
							llaveDet.CORRELATIVO = detalle.ID;
							llaveDet.GALPON = detalle.GALPON;
							llaveDet.MATNR = detalle.PRODUCTO;
							if (detalle.LOTE === undefined || detalle.LOTE === null) {
								llaveDet.LOTE_MTECH = "";
							} else {
								llaveDet.LOTE_MTECH = detalle.LOTE;
							}
							if (detalle.LIFNR_CAP === undefined || detalle.LIFNR_CAP === null) {
								llaveDet.LIFNR_CAP = "";
							} else {
								llaveDet.LIFNR_CAP = detalle.LIFNR_CAP;
							}
							llaveDet.FEC_INICIO = detalle.PROINICIOFEC;
							llaveDet.FEC_FINAL = detalle.PROFINALFEC;
							llaveDet.HOR_INICIO = detalle.PROINICIOHOUR;
							if (this.idSeccionSAP === "3") {
								if (detalle.DESCARTE === undefined || detalle.DESCARTE === null) {
									llaveDet.DESCARTE = "";
								} else {
									llaveDet.DESCARTE = detalle.DESCARTE.toString();
								}
							}
							llaveDet.HOR_FINAL = detalle.PROFINALHOUR;
							llaveDet.CORRAL = detalle.CORRAL;
							llaveDet.TOTAL_JABAS = detalle.CANTJABAS.toString();
							llaveDet.TOTAL_POLLOS = detalle.CANTTOTAL.toString();
							llaveDet.UND_JABA_P = detalle.POLLOJABA.toString();
							llaveDet.UND_SEXO = detalle.SEXO.toString();
							llaveDet.PESO_PROM = detalle.PESOPOLLO.toString();
							if (detalle.ESTADO !== "Completo") {
								realizar = false;
							}
							ZTSD_PES_ACO_DET.push(llaveDet);
							for (var p = 0; p < detalle.PESAJE.length; p++) {
								llavePos = {};
								llavePos.MANDT = "";
								llavePos.KUNNR = orgJabasGranja[a].CLIENTE;
								llavePos.ID = ordeIngSeleccionado[0].ID;
								llavePos.ID_UBI = orgJabasGranja[a].GRANJA;
								llavePos.GALPON = detalle.GALPON;
								llavePos.MATNR = detalle.PRODUCTO;
								llavePos.UND_SEXO = detalle.SEXO.toString();
								llavePos.CORREL = detalle.PESAJE[p].POS;
								llavePos.CORRELATIVO = detalle.PESAJE[p].ID;
								// llavePos.LIFNR_CAP = "";
								// llavePos.LOTE_MTECH = detalle.LOTE;
								// llavePos.FEC_INICIO = detalle.PROINICIOFEC;
								// llavePos.FEC_FINAL = detalle.PROFINALFEC;
								// llavePos.POSI = detalle.PESAJE[p].POS;
								// llavePos.PESAJE = detalle.PESAJE[p].VALOR;
								llavePos.PESO = detalle.PESAJE[p].VALOR;
								llavePos.AVES_PESADA = detalle.PESAJE[p].TOTALPESADA;
								llavePos.JABAS_PESADA = detalle.PESAJE[p].CANT_JABAS;
								llavePos.PESO_PROM = detalle.PESAJE[p].PESO_PROM;
								llavePos.UND_JABA_P = (detalle.PESAJE[p].TOTALPESADA / detalle.PESAJE[p].CANT_JABAS);
								llavePos.CANT_JABAS = detalle.PESAJE[p].CANT_JABAS;

								ZTSD_PES_ACO_POS.push(llavePos);

							}
						}

					}
					var llave_total = {};
					llave_total.pesajeacopio_cab = ZTSD_PES_ACO_CAB;
					llave_total.pesajeacopio_det = ZTSD_PES_ACO_DET;
					llave_total.pesajeacopio_pos = ZTSD_PES_ACO_POS;
					ITAB.push(llave_total);
					if (realizar) {
						ITAB = JSON.stringify(ITAB);
						//PESACCR
						var texto = "/DEV/sap/bc/zsd_sist_desp/PESACMO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
							null + "/" +
							null + "/" + null;
						$.ajax(texto, {
							type: 'GET',
							async: false,
							beforeSend: function (xhr) {
								xhr.setRequestHeader("X-CSRF-Token", "Fetch");
							},
							complete: function (xhr) {
								var token = xhr.getResponseHeader("X-CSRF-Token");
								$.ajax(texto, {
									type: 'POST',
									data: ITAB,
									beforeSend: function (xhr) {
										xhr.setRequestHeader('X-CSRF-Token', token);

									},
									success: function (response) {
										try {
											var llave = {};
											var vector = [];
											for (var r = 0; r < response.ITAB.length; r++) {
												llave = {};
												if (response.ITAB[r].MSGTYP === "S") {
													llave.type = "Success";
													llave.title = "Mensaje de éxito";
												} else if (response.ITAB[r].MSGTYP === "W") {
													llave.type = "Warning";
													llave.title = "Mensaje de alerta";
												} else {
													llave.type = "Error";
													llave.title = "Mensaje de error";
												}
												llave.id = response.ITAB[r].ID;
												llave.subtitle = response.ITAB[r].MSG;
												vector.push(llave);
											}
											model.setProperty("/ERRORES2", vector);
											sap.ui.core.BusyIndicator.hide();
											this.handleMessageViewPress("JABA");

										} catch (err) {
											console.log(err);
											var dialog2 = new sap.m.Dialog({
												title: 'Éxito',
												type: 'Message',
												state: 'Success',
												content: new sap.m.Text({
													text: "Se guardó el Pesado por Jabas con éxito."
												}),
												beginButton: new sap.m.Button({
													text: 'Aceptar',
													press: function () {
														this.pressGo("detailJabas");
														// this.getSplitAppObj().to(this.createId(""));
														//this.busqueda(true);
														dialog2.close();
													}.bind(this)
												}),
												afterClose: function () {
													dialog2.destroy();
												}
											});
											dialog2.open();
										}
										this.getView().setBusy(false);
										this.getView().byId("idGuardarJaba01").setEnabled(true);
									}.bind(this),
									error: function (response) {
										console.log(response);
										this.generarMensajeError2(response);
										this.getView().setBusy(false);
										this.getView().byId("idGuardarJaba01").setEnabled(true);
									}.bind(this)
								});
							}.bind(this),
							success: function (response) { },
							error: function (response) {
								console.log(response);
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
								this.getView().byId("idGuardarJaba01").setEnabled(true);
							}.bind(this)
						});
					} else {
						var dialog = new sap.m.Dialog({
							title: "Alerta",
							type: "Message",
							state: "Warning",
							content: new sap.m.Text({
								text: "Se requiere completar todos los pesajes de galpón agregados."

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();

								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});
						dialog.open();
						this.getView().setBusy(false);
						this.getView().byId("idGuardarJaba01").setEnabled(true);
					}
				} else {
					this.getView().setBusy(true);
					this.getView().byId("idGuardarJaba01").setEnabled(false);
					var ZTSD_PES_JAB_CAB = [];
					var ZTSD_PES_JAB_DET = [];
					var ZTSD_PES_JAB_POS = [];
					var ZTSD_PES_JAB_VAC = [];
					var ITAB = [];
					var model = this.getView().getModel();
					var orgJabasGranja = model.getProperty("/orgJabasGranja");
					var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
					var llave = {};
					var llaveDet = {};
					var llavePos = {};
					var llavePes = {};
					var detalle;
					var pesoJaba;
					for (var a = 0; a < orgJabasGranja.length; a++) {
						llave = {};
						llave.MANDT = "";
						llave.ID = ordeIngSeleccionado[0].ID;
						llave.PESO_ENVASE = orgJabasGranja[a].PESO_PROM;
						llave.ID_UBI = orgJabasGranja[a].GRANJA;
						llave.GUIA = orgJabasGranja[a].DOCUMENTO;
						llave.FEC_INGRESO = orgJabasGranja[a].FEC_INGRESO;
						llave.FEC_SALIDA = orgJabasGranja[a].FEC_SALIDA;
						llave.HOR_INGRESO = orgJabasGranja[a].HOR_INGRESO;
						llave.HOR_SALIDA = orgJabasGranja[a].HOR_SALIDA;
						llave.DESTINO = orgJabasGranja[a].DESTINO;
						if (orgJabasGranja[a].CERRADO) {
							llave.CERRADO = "X";
						} else {
							llave.CERRADO = "";
						}
						llave.COMENTARIO = "";
						llave.ERNAM = orgJabasGranja[a].ERNAM;
						llave.ERDAT = orgJabasGranja[a].ERDAT;
						llave.ERZET = orgJabasGranja[a].ERZET;
						llave.AENAM = orgJabasGranja[a].AENAM;
						llave.AEDAT = orgJabasGranja[a].AEDAT;
						llave.AEZET = orgJabasGranja[a].AEZET;
						ZTSD_PES_JAB_CAB.push(llave);
						for (var d = 0; d < orgJabasGranja[a].DETALLE.length; d++) {
							detalle = orgJabasGranja[a].DETALLE[d];
							llaveDet = {};
							llaveDet.MANDT = "";
							llaveDet.ID = ordeIngSeleccionado[0].ID;
							llaveDet.ID_UBI = orgJabasGranja[a].GRANJA;
							llaveDet.GALPON = detalle.GALPON;
							llaveDet.MATNR = detalle.PRODUCTO;
							if (detalle.LOTE === undefined || detalle.LOTE === null) {
								llaveDet.LOTE_MTECH = "";
							} else {
								llaveDet.LOTE_MTECH = detalle.LOTE;
							}
							if (detalle.LIFNR_CAP === undefined || detalle.LIFNR_CAP === null) {
								llaveDet.LIFNR_CAP = "";
							} else {
								llaveDet.LIFNR_CAP = detalle.LIFNR_CAP;
							}
							llaveDet.FEC_INICIO = detalle.PROINICIOFEC;
							llaveDet.CORRELATIVO = detalle.ID;
							llaveDet.FEC_FINAL = detalle.PROFINALFEC;
							llaveDet.HOR_INICIO = detalle.PROINICIOHOUR;
							llaveDet.HOR_FINAL = detalle.PROFINALHOUR;
							llaveDet.CORRAL = detalle.CORRAL;
							llaveDet.TOTAL_JABAS = detalle.CANTJABAS.toString();
							llaveDet.TOTAL_POLLOS = detalle.CANTTOTAL.toString();
							llaveDet.UND_JABA_P = detalle.POLLOJABA.toString();
							if (this.idSeccionSAP === "3") {
								if (detalle.DESCARTE === undefined || detalle.DESCARTE === null) {
									llaveDet.DESCARTE = "";
								} else {
									llaveDet.DESCARTE = detalle.DESCARTE.toString();
								}
							}
							llaveDet.UND_SEXO = detalle.SEXO.toString();
							llaveDet.PESO_PROM = detalle.PESOPOLLO.toString();
							if (detalle.ESTADO !== "Completo") {
								realizar = false;
							}
							ZTSD_PES_JAB_DET.push(llaveDet);
							for (var p = 0; p < detalle.PESAJE.length; p++) {
								llavePos = {};
								llavePos.MANDT = "";
								llavePos.ID = ordeIngSeleccionado[0].ID;
								llavePos.ID_UBI = orgJabasGranja[a].GRANJA;;
								llavePos.GALPON = detalle.GALPON;
								llavePos.MATNR = detalle.PRODUCTO;
								llavePos.UND_SEXO = detalle.SEXO.toString();
								llavePos.LIFNR_CAP = "";
								llavePos.CORRAL = detalle.CORRAL;
								llavePos.LOTE_MTECH = detalle.LOTE;
								llavePos.CORRELATIVO = detalle.ID;
								llavePos.FEC_INICIO = detalle.PROINICIOFEC;
								llavePos.FEC_FINAL = detalle.PROFINALFEC;
								llavePos.POSI = detalle.PESAJE[p].POS;
								llavePos.PESAJE = detalle.PESAJE[p].VALOR;
								llavePos.CANT_JABAS = detalle.PESAJE[p].CANT_JABAS;
								llavePos.PESO_PROM = detalle.PESAJE[p].PESO_PROM;
								llavePos.UND_JABA_P = detalle.PESAJE[p].UND_JABA_P;
								ZTSD_PES_JAB_POS.push(llavePos);
							}
						}
						for (var pe = 0; pe < orgJabasGranja[a].DETALLE_VAC.length; pe++) {
							pesoJaba = orgJabasGranja[a].DETALLE_VAC[pe];
							llavePes = {};
							llavePes.ID = ordeIngSeleccionado[0].ID;
							llavePes.ID_UBI = orgJabasGranja[a].GRANJA;
							llavePes.CORRELATIVO = pesoJaba.CORRELATIVO.toString();
							llavePes.PESO = pesoJaba.PESO.toString();
							llavePes.CANT_JABAS_VAC = pesoJaba.CANT_JABAS_VAC.toString();
							ZTSD_PES_JAB_VAC.push(llavePes);
						}
					}
					if (realizar) {
						var llave_total = {};
						llave_total.pesajejaba_cab = ZTSD_PES_JAB_CAB;
						llave_total.pesajejaba_det = ZTSD_PES_JAB_DET;
						llave_total.pesajejaba_pos = ZTSD_PES_JAB_POS;
						llave_total.pesajejaba_vac = ZTSD_PES_JAB_VAC;
						ITAB.push(llave_total);
						console.log(ITAB);
						ITAB = JSON.stringify(ITAB);
						var texto = "/DEV/sap/bc/zsd_sist_desp/PESJABMO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null +
							"/" +
							null + "/" +
							null + "/" + null;
						$.ajax(texto, {
							type: 'GET',
							async: false,
							beforeSend: function (xhr) {
								xhr.setRequestHeader("X-CSRF-Token", "Fetch");
							},
							complete: function (xhr) {
								var token = xhr.getResponseHeader("X-CSRF-Token");
								$.ajax(texto, {
									type: 'POST',
									data: ITAB,
									beforeSend: function (xhr) {
										xhr.setRequestHeader('X-CSRF-Token', token);

									},
									success: function (response) {
										try {
											var llave = {};
											var vector = [];
											for (var r = 0; r < response.ITAB.length; r++) {
												llave = {};
												if (response.ITAB[r].MSGTYP === "S") {
													llave.type = "Success";
													llave.title = "Mensaje de éxito";
												} else if (response.ITAB[r].MSGTYP === "W") {
													llave.type = "Warning";
													llave.title = "Mensaje de alerta";
												} else {
													llave.type = "Error";
													llave.title = "Mensaje de error";
												}
												llave.id = response.ITAB[r].ID;
												llave.subtitle = response.ITAB[r].MSG;
												vector.push(llave);
											}
											model.setProperty("/ERRORES2", vector);
											sap.ui.core.BusyIndicator.hide();
											this.handleMessageViewPress("JABA");

										} catch (err) {
											console.log(err);
											var dialog2 = new sap.m.Dialog({
												title: 'Éxito',
												type: 'Message',
												state: 'Success',
												content: new sap.m.Text({
													text: "Se guardó el Pesado por Jabas con éxito."
												}),
												beginButton: new sap.m.Button({
													text: 'Aceptar',
													press: function () {
														this.pressGo("detailJabas");
														this.getView().byId("idPesoPromJaba01").setValue("");
														// this.getSplitAppObj().to(this.createId(""));
														//this.busqueda(true);
														dialog2.close();
													}.bind(this)
												}),
												afterClose: function () {
													dialog2.destroy();
												}
											});
											dialog2.open();
										}
										this.getView().byId("idPesoPromJaba01").setValue("");
										this.getView().setBusy(false);
										this.getView().byId("idGuardarJaba01").setEnabled(true);
									}.bind(this),
									error: function (response) {
										this.generarMensajeError2(response);
										this.getView().setBusy(false);
										this.getView().byId("idGuardarJaba01").setEnabled(true);
									}.bind(this)
								});
							}.bind(this),
							success: function (response) { },
							error: function (response) {
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
								this.getView().byId("idGuardarJaba01").setEnabled(true);
							}.bind(this)
						});
					} else {
						var dialog = new sap.m.Dialog({
							title: "Alerta",
							type: "Message",
							state: "Warning",
							content: new sap.m.Text({
								text: "Se requiere completar todos los pesajes de galpón agregados."

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();

								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});
						dialog.open();
						this.getView().setBusy(false);
						this.getView().byId("idGuardarJaba01").setEnabled(true);
					}
				}
			},
			btnInsertarGranja2: function () {
				var canContinue = true;
				var inputs = [
					this.getView().byId("DTPGranja12")
				];
				var fechas2 = [
					this.getView().byId("DTPGranja12")
				];
				var selects = [
					this.getView().byId("idComboGranjaAtr2"),
					this.getView().byId("idComboDestinoAtr2")
				];
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue) {
					var model = this.getView().getModel();
					var granjaSelect = this.getView().byId("idComboGranjaAtr2").getSelectedItem().getKey();
					var destinoSelect = this.getView().byId("idComboDestinoAtr2").getSelectedItem().getKey();
					var orgAtrapadoGranja = model.getProperty("/orgAtrapadoGranja");
					var error = false;
					var mensaje = "";
					if (this.idSeccionSAP === "2") {
						for (var i = 0; i < orgAtrapadoGranja.length; i++) {
							if (orgAtrapadoGranja[i].GRANJA === granjaSelect && orgAtrapadoGranja[i].DESTINO === destinoSelect) {
								error = true;
								mensaje = "La granja " + granjaSelect + " y el destino " + destinoSelect + " ya fueron agregados.";
							}
						}
					} else {
						for (var i = 0; i < orgAtrapadoGranja.length; i++) {
							if (orgAtrapadoGranja[i].GRANJA === granjaSelect) {
								error = true;
								mensaje = "La granja " + granjaSelect + " ya ha sido agregada.";
							}
						}
					}

					if (!error) {
						var llaveOrdenPeso = {};
						var fechaIngreso = this.getView().byId("DTPGranja12").getValue();
						if (this.getView().byId("idComboGranjaAtr2").getItems().length === 0) {
							llaveOrdenPeso.GRANJA = "";
							llaveOrdenPeso.GRANJA_TXT = "";
							llaveOrdenPeso.FARMNO = "";
						} else {
							llaveOrdenPeso.GRANJA = granjaSelect;
							llaveOrdenPeso.GRANJA_TXT = this.getView().byId("idComboGranjaAtr2").getSelectedItem().getText();
							llaveOrdenPeso.FARMNO = this.getView().byId("idComboGranjaAtr2").getSelectedItem().getBindingContext().getObject().FARMNO;
						}
						llaveOrdenPeso.DESTINO = this.getView().byId("idComboDestinoAtr2").getSelectedItem().getKey();
						llaveOrdenPeso.DESTINO_TXT = this.getView().byId("idComboDestinoAtr2").getSelectedItem().getText();
						llaveOrdenPeso.INGRESO = fechaIngreso;
						var fechaIngresoSplit = fechaIngreso.split(" - ");
						llaveOrdenPeso.SALIDA = "";

						llaveOrdenPeso.FEC_INGRESO = fechaIngresoSplit[1];
						llaveOrdenPeso.HORA_INGRESO = fechaIngresoSplit[0];
						llaveOrdenPeso.FEC_SALIDA = "";
						llaveOrdenPeso.HORA_SALIDA = "";
						llaveOrdenPeso.PRECINTO = "";

						llaveOrdenPeso.DOCUMENTO = "";
						llaveOrdenPeso.POS = this.conteoGranja.toString();
						this.conteoGranja = this.conteoGranja + 1;
						llaveOrdenPeso.DETALLE = [];

						console.log(llaveOrdenPeso);
						orgAtrapadoGranja.push(llaveOrdenPeso);
						model.setProperty("/orgAtrapadoGranja", orgAtrapadoGranja);
					} else {
						sap.m.MessageToast.show(mensaje);
					}

				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere seleccionar/ingresar todos los campos obligatorios."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
				}

			},
			btnInsertarGranja: function () {
				var canContinue = true;
				var inputs = [
					this.getView().byId("DTPGranja1")
				];
				var fechas2 = [
					this.getView().byId("DTPGranja1")
				];
				var selects = [
					this.getView().byId("idComboGranjaAtr"),
					this.getView().byId("idComboDestinoAtr")
				];
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue) {
					var model = this.getView().getModel();
					var granjaSelect = this.getView().byId("idComboGranjaAtr").getSelectedItem().getKey();
					var destinoSelect = this.getView().byId("idComboDestinoAtr").getSelectedItem().getKey();
					var orgAtrapadoGranja = model.getProperty("/orgAtrapadoGranja");
					var error = false;
					var mensaje = "";
					if (this.idSeccionSAP === "2") {
						for (var i = 0; i < orgAtrapadoGranja.length; i++) {
							if (orgAtrapadoGranja[i].GRANJA === granjaSelect && orgAtrapadoGranja[i].DESTINO === destinoSelect) {
								error = true;
								mensaje = "La granja " + granjaSelect + " y el destino " + destinoSelect + " ya fueron agregados.";

							}
						}
					} else {
						for (var i = 0; i < orgAtrapadoGranja.length; i++) {
							if (orgAtrapadoGranja[i].GRANJA === granjaSelect) {
								error = true;
								mensaje = "La granja " + granjaSelect + " ya ha sido agregada.";
							}
						}
					}

					if (!error) {
						var llaveOrdenPeso = {};
						var fechaIngreso = this.getView().byId("DTPGranja1").getValue();
						if (this.getView().byId("idComboGranjaAtr").getItems().length === 0) {
							llaveOrdenPeso.GRANJA = "";
							llaveOrdenPeso.GRANJA_TXT = "";
							llaveOrdenPeso.FARMNO = "";
						} else {
							llaveOrdenPeso.GRANJA = granjaSelect;
							llaveOrdenPeso.GRANJA_TXT = this.getView().byId("idComboGranjaAtr").getSelectedItem().getText();
							llaveOrdenPeso.FARMNO = this.getView().byId("idComboGranjaAtr").getSelectedItem().getBindingContext().getObject().FARMNO;
						}
						llaveOrdenPeso.DESTINO = this.getView().byId("idComboDestinoAtr").getSelectedItem().getKey();
						llaveOrdenPeso.DESTINO_TXT = this.getView().byId("idComboDestinoAtr").getSelectedItem().getText();
						llaveOrdenPeso.INGRESO = fechaIngreso;
						var fechaIngresoSplit = fechaIngreso.split(" - ");
						llaveOrdenPeso.SALIDA = "";

						llaveOrdenPeso.FEC_INGRESO = fechaIngresoSplit[1];
						llaveOrdenPeso.HORA_INGRESO = fechaIngresoSplit[0];
						llaveOrdenPeso.FEC_SALIDA = "";
						llaveOrdenPeso.HORA_SALIDA = "";
						llaveOrdenPeso.CERRADO = false;
						llaveOrdenPeso.PRECINTO = "";

						llaveOrdenPeso.DOCUMENTO = "";
						llaveOrdenPeso.POS = this.conteoGranja.toString();
						this.conteoGranja = this.conteoGranja + 1;
						llaveOrdenPeso.DETALLE = [];

						console.log(llaveOrdenPeso);
						orgAtrapadoGranja.push(llaveOrdenPeso);
						model.setProperty("/orgAtrapadoGranja", orgAtrapadoGranja);
					} else {
						sap.m.MessageToast.show(mensaje);
					}

				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere seleccionar/ingresar todos los campos obligatorios."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
				}

			},
			btnInsertarGranja3: function () {
				var canContinue = true;
				var inputs = [
					this.getView().byId("DTPGranjaCap")
				];
				var fechas2 = [
					this.getView().byId("DTPGranjaCap")
				];
				var selects = [
					this.getView().byId("idComboGranjaCap"),
					this.getView().byId("idComboDestinoCap")
				];
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue) {
					var model = this.getView().getModel();
					var granjaSelect = this.getView().byId("idComboGranjaCap").getSelectedItem().getKey();
					var orgAtrapadoGranja = model.getProperty("/orgAtrapadoGranja");
					var error = false;
					for (var i = 0; i < orgAtrapadoGranja.length; i++) {
						if (orgAtrapadoGranja[i].GRANJA === granjaSelect) {
							error = true;
						}
					}

					if (!error) {
						var llaveOrdenPeso = {};
						var fechaIngreso = this.getView().byId("DTPGranjaCap").getValue();
						if (this.getView().byId("idComboGranjaCap").getItems().length === 0) {
							llaveOrdenPeso.GRANJA = "";
							llaveOrdenPeso.GRANJA_TXT = "";
							llaveOrdenPeso.FARMNO = "";
						} else {
							llaveOrdenPeso.GRANJA = granjaSelect;
							llaveOrdenPeso.GRANJA_TXT = this.getView().byId("idComboGranjaCap").getSelectedItem().getText();
							llaveOrdenPeso.FARMNO = this.getView().byId("idComboGranjaCap").getSelectedItem().getBindingContext().getObject().FARMNO;
						}
						llaveOrdenPeso.DESTINO = this.getView().byId("idComboDestinoCap").getSelectedItem().getKey();
						llaveOrdenPeso.DESTINO_TXT = this.getView().byId("idComboDestinoCap").getSelectedItem().getText();
						llaveOrdenPeso.INGRESO = fechaIngreso;
						var fechaIngresoSplit = fechaIngreso.split(" - ");
						llaveOrdenPeso.SALIDA = "";

						llaveOrdenPeso.FEC_INGRESO = fechaIngresoSplit[1];
						llaveOrdenPeso.HORA_INGRESO = fechaIngresoSplit[0];
						llaveOrdenPeso.FEC_SALIDA = "";
						llaveOrdenPeso.HORA_SALIDA = "";
						llaveOrdenPeso.CERRADO = false;
						llaveOrdenPeso.PRECINTO = "";

						llaveOrdenPeso.DOCUMENTO = "";
						llaveOrdenPeso.POS = this.conteoGranja.toString();
						this.conteoGranja = this.conteoGranja + 1;
						llaveOrdenPeso.DETALLE = [];

						console.log(llaveOrdenPeso);
						orgAtrapadoGranja.push(llaveOrdenPeso);
						model.setProperty("/orgAtrapadoGranja", orgAtrapadoGranja);
					} else {
						sap.m.MessageToast.show("La granja " + granjaSelect + " ya ha sido agregada.");
					}

				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere seleccionar/ingresar todos los campos obligatorios."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
				}

			},
			btnInsertarJabas: function () {
				var canContinue = true;
				var inputs = [
					this.getView().byId("DTPGranja1J"),
					// this.getView().byId("DTPGranja2J"),
					this.getView().byId("idPesoPromJaba")
				];
				var fechas2 = [
					this.getView().byId("DTPGranja1J")
				];
				var selects = [];
				if (this.getView().byId("idComboGranjaJaba").getItems().length !== 0) {
					selects.push(this.getView().byId("idComboGranjaJaba"));
				}
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});
				if (this.getView().byId("idPesoPromJaba").getValue() === "0") {
					this.getView().byId("idPesoPromJaba").setValueState("Error");
					canContinue = false;
				} else {
					this.getView().byId("idPesoPromJaba").setValueState("None");
				}
				if (canContinue) {
					var model = this.getView().getModel();
					var orgJabasGranja = model.getProperty("/orgJabasGranja");

					var granjaSelect = this.getView().byId("idComboGranjaJaba").getSelectedItem().getKey();
					var error = false;
					for (var i = 0; i < orgJabasGranja.length; i++) {
						if (orgJabasGranja[i].GRANJA === granjaSelect) {
							error = true;
						}
					}
					if (!error) {

						var llaveOrdenPeso = {};
						var fechaIngreso = this.getView().byId("DTPGranja1J").getValue();
						if (this.getView().byId("idComboGranjaJaba").getItems().length === 0) {
							llaveOrdenPeso.GRANJA = "";
							llaveOrdenPeso.GRANJA_TXT = "";
							llaveOrdenPeso.FARMNO = "";
						} else {
							llaveOrdenPeso.GRANJA = this.getView().byId("idComboGranjaJaba").getSelectedItem().getKey();
							llaveOrdenPeso.GRANJA_TXT = this.getView().byId("idComboGranjaJaba").getSelectedItem().getText();
							llaveOrdenPeso.FARMNO = this.getView().byId("idComboGranjaJaba").getSelectedItem().getBindingContext().getObject().FARMNO;
						}
						// llaveOrdenPeso.CLIENTE = this.getView().byId("idComboClienteJaba").getSelectedItem().getKey();
						// llaveOrdenPeso.CLIENTE_TXT = this.getView().byId("idComboClienteJaba").getSelectedItem().getText();
						llaveOrdenPeso.CLIENTE = "";
						llaveOrdenPeso.CLIENTE_TXT = "";
						llaveOrdenPeso.INGRESO = fechaIngreso;
						var fechaIngresoSplit = fechaIngreso.split(" - ");
						//var fechaSalida = this.getView().byId("DTPGranja2J").getValue();
						llaveOrdenPeso.SALIDA = "";
						// var fechaSalidaSplit = fechaSalida.split(" - ");

						llaveOrdenPeso.FEC_INGRESO = fechaIngresoSplit[1];
						llaveOrdenPeso.PESO_PROM = this.getView().byId("idPesoPromJaba").getValue();
						llaveOrdenPeso.HORA_INGRESO = fechaIngresoSplit[0];
						llaveOrdenPeso.FEC_SALIDA = "";
						llaveOrdenPeso.HORA_SALIDA = "";
						llaveOrdenPeso.CERRADO = false;
						if (this.idEscenarioSAP !== "3") {
							var PESOPROMJABA = model.getProperty("/PESOPROMJABA");
							llaveOrdenPeso.PESOPROMJABA = PESOPROMJABA;
						}

						var parte1 = this.getView().byId("idDocPart1J").getValue();
						var parte2 = this.getView().byId("idDocPart2J").getValue();
						llaveOrdenPeso.DOCUMENTO = parte1 + "-" + parte2;
						llaveOrdenPeso.POS = this.conteoGranja.toString();
						this.conteoGranja = this.conteoGranja + 1;
						llaveOrdenPeso.DETALLE = [];
						this.correlativoPesoPromJava = 0;
						this.getView().byId("idPesoPromJaba").setValue("0");
						console.log(llaveOrdenPeso);
						orgJabasGranja.push(llaveOrdenPeso);
						model.setProperty("/orgJabasGranja", orgJabasGranja);
					} else {
						sap.m.MessageToast.show("La granja " + granjaSelect + " ya ha sido agregada.");
					}
				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere ingresar/seleccionar todos los campos."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}
			},
			btnInsertarJabas2: function () {
				var canContinue = true;
				var inputs = [
					this.getView().byId("DTPGranja1Jaba01"),
					// this.getView().byId("DTPGranja2Jaba01"),
					this.getView().byId("idPesoPromJaba01")
				];
				var fechas2 = [
					this.getView().byId("DTPGranja1Jaba01")
				];
				var selects = [];
				if (this.getView().byId("idComboGranjaJaba01").getItems().length !== 0) {
					selects.push(this.getView().byId("idComboGranjaJaba01"));
				}
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue) {

					var model = this.getView().getModel();
					var orgJabasGranja = model.getProperty("/orgJabasGranja");
					var granjaSelect = this.getView().byId("idComboGranjaJaba01").getSelectedItem().getKey();
					var error = false;
					for (var i = 0; i < orgJabasGranja.length; i++) {
						if (orgJabasGranja[i].GRANJA === granjaSelect) {
							error = true;
						}
					}

					if (!error) {

						var llaveOrdenPeso = {};
						var fechaIngreso = this.getView().byId("DTPGranja1Jaba01").getValue();
						if (this.getView().byId("idComboGranjaJaba01").getItems().length === 0) {
							llaveOrdenPeso.GRANJA = "";
							llaveOrdenPeso.GRANJA_TXT = "";
							llaveOrdenPeso.FARMNO = "";
						} else {
							llaveOrdenPeso.GRANJA = this.getView().byId("idComboGranjaJaba01").getSelectedItem().getKey();
							llaveOrdenPeso.GRANJA_TXT = this.getView().byId("idComboGranjaJaba01").getSelectedItem().getText();
							llaveOrdenPeso.FARMNO = this.getView().byId("idComboGranjaJaba01").getSelectedItem().getBindingContext().getObject().FARMNO;
						}
						// llaveOrdenPeso.CLIENTE = this.getView().byId("idComboClienteJaba").getSelectedItem().getKey();
						// llaveOrdenPeso.CLIENTE_TXT = this.getView().byId("idComboClienteJaba").getSelectedItem().getText();
						llaveOrdenPeso.CLIENTE = "";
						llaveOrdenPeso.CLIENTE_TXT = "";
						llaveOrdenPeso.INGRESO = fechaIngreso;
						var fechaIngresoSplit = fechaIngreso.split(" - ");
						// var fechaSalida = this.getView().byId("DTPGranja2Jaba01").getValue();
						llaveOrdenPeso.SALIDA = "";
						// var fechaSalidaSplit = fechaSalida.split(" - ");

						llaveOrdenPeso.FEC_INGRESO = fechaIngresoSplit[1];
						llaveOrdenPeso.PESO_PROM = this.getView().byId("idPesoPromJaba01").getValue();
						llaveOrdenPeso.HOR_INGRESO = fechaIngresoSplit[0];
						llaveOrdenPeso.FEC_SALIDA = "";
						llaveOrdenPeso.HOR_SALIDA = "";
						llaveOrdenPeso.CERRADO = false;

						var parte1 = this.getView().byId("idDocPart1Jaba01").getValue();
						var parte2 = this.getView().byId("idDocPart2Jaba01").getValue();
						llaveOrdenPeso.DOCUMENTO = parte1 + "-" + parte2;
						llaveOrdenPeso.POS = this.conteoGranja.toString();
						this.conteoGranja = this.conteoGranja + 1;
						llaveOrdenPeso.DETALLE = [];

						console.log(llaveOrdenPeso);
						orgJabasGranja.push(llaveOrdenPeso);
						model.setProperty("/orgJabasGranja", orgJabasGranja);
					} else {
						sap.m.MessageToast.show("La granja " + granjaSelect + " ya ha sido agregada.");
					}

				} else {
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere ingresar/seleccionar todos los campos."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}

			},
			evtRowGranja: function (evt, accion) {
				var model = this.getView().getModel();
				var orgAtrapadoGranja = model.getProperty("/orgAtrapadoGranja");
				if (evt.getSource().getSelectedIndices().length !== 0) {
					var objeto = evt.getSource().getSelectedIndices()[0];
					var idNum = objeto;
					objeto = orgAtrapadoGranja[objeto];
					console.log("OBJETO GRANJa");
					console.log(objeto);
					var vector = [];
					var llave = {};
					llave = objeto;
					vector.push(llave);
					this.EditarGranja = objeto;
					model.setProperty("/ordeIngSeleccionadoGranja", vector);
					this.getView().byId("idAgregarAtrapado").setEnabled(true);
					this.pathAtrapado = "/orgAtrapadoGranja/" + idNum;
					var detalleAtrapado = objeto.DETALLE;
					model.setProperty("/listTablaAtrapadoAgregado", detalleAtrapado);
					if (accion === "crear") {
						this.galpponSelectionChange(objeto.FARMNO, "idGalponAtrapado");
					} else {
						this.galpponSelectionChange(objeto.FARMNO, "idGalponAtrapado2");
						var combobox = this.getView().byId("idProductoAtrapado2");
						var firstItem = combobox.getItems()[0];
						combobox.setSelectedItem(firstItem, true);
					}

					// this.getView().byId("idLoteMtechAtrapado").setEnabled(true);
					console.log(objeto.DOCUMENTO);
					if (objeto.DOCUMENTO === "") {
						try {
							this.getView().byId("idPesoPromM").setEnabled(true);
							this.getView().byId("idCantCerdos").setEnabled(true);
							this.getView().byId("idPesoPromH").setEnabled(true);
							this.getView().byId("idPolloJabaHembra").setEnabled(true);
							this.getView().byId("idCantJabaHembra").setEnabled(true);
							this.getView().byId("idCantJabaMacho").setEnabled(true);
							this.getView().byId("idCantCerdos2").setEnabled(true);
							this.getView().byId("DTPATR3").setEnabled(true);
							this.getView().byId("DTPATR4").setEnabled(true);
							this.getView().byId("idGalponAtrapado").setEnabled(true);
							this.getView().byId("idProductoAtrapado").setEnabled(true);
							this.getView().byId("idPolloJabaMacho").setEnabled(true);
							this.getView().byId("idCorralAtrapado").setEnabled(true);
							this.getView().byId("idProveedorJaba2").setEnabled(true);
							this.getView().byId("idPesoPromM2").setEnabled(true);
							// this.getView().byId("idCantCerdos").setEnabled(false);
							this.getView().byId("idPesoPromH2").setEnabled(true);
							this.getView().byId("idPolloJabaHembra2").setEnabled(true);
							this.getView().byId("idCantJabaHembra2").setEnabled(true);
							this.getView().byId("idCantJabaMacho2").setEnabled(true);
							this.getView().byId("idComboLoteMtech").setEnabled(true);
							this.getView().byId("idComboLoteMtech2").setEnabled(true);
							this.getView().byId("DTPATR32").setEnabled(true);
							this.getView().byId("idPesoReferencialCerdo2").setEnabled(true);
							this.getView().byId("idPesoReferencialCerdo").setEnabled(true);
							this.getView().byId("DTPATR42").setEnabled(true);
							this.getView().byId("idGalponAtrapado2").setEnabled(true);
							this.getView().byId("idProductoAtrapado2").setEnabled(true);
							this.getView().byId("idPolloJabaMacho2").setEnabled(true);
							this.getView().byId("idCorralAtrapado2").setEnabled(true);
							this.getView().byId("idProveedorJaba22").setEnabled(true);
							this.getView().byId("idAgregarAtrapado2").setEnabled(true);
							this.selectProductoAtrapado();
							this.getView().byId("idColumnElimDetAtr").setVisible(true);
						} catch (err) {
							console.log(err);
						}

					} else {
						this.getView().byId("idColumnElimDetAtr").setVisible(false);
						this.getView().byId("idPesoPromM").setEnabled(false);
						this.getView().byId("idCantCerdos").setEnabled(false);
						this.getView().byId("idPesoPromH").setEnabled(false);
						this.getView().byId("idPolloJabaHembra").setEnabled(false);
						this.getView().byId("idCantJabaHembra").setEnabled(false);
						this.getView().byId("idCantJabaMacho").setEnabled(false);
						this.getView().byId("DTPATR3").setEnabled(false);
						this.getView().byId("DTPATR4").setEnabled(false);
						this.getView().byId("idGalponAtrapado").setEnabled(false);
						this.getView().byId("idProductoAtrapado").setEnabled(false);
						this.getView().byId("idPolloJabaMacho").setEnabled(false);
						this.getView().byId("idCorralAtrapado").setEnabled(false);
						this.getView().byId("idProveedorJaba2").setEnabled(false);
						this.getView().byId("idPesoPromM2").setEnabled(false);
						this.getView().byId("idPesoPromH2").setEnabled(false);
						this.getView().byId("idPolloJabaHembra2").setEnabled(false);
						this.getView().byId("idCantJabaHembra2").setEnabled(false);
						this.getView().byId("idCantJabaMacho2").setEnabled(false);
						this.getView().byId("idCantCerdos2").setEnabled(false);
						this.getView().byId("DTPATR32").setEnabled(false);
						this.getView().byId("idPesoReferencialCerdo2").setEnabled(false);
						this.getView().byId("idPesoReferencialCerdo").setEnabled(false);
						this.getView().byId("DTPATR42").setEnabled(false);
						this.getView().byId("idGalponAtrapado2").setEnabled(false);
						this.getView().byId("idProductoAtrapado2").setEnabled(false);
						this.getView().byId("idComboLoteMtech").setEnabled(false);
						this.getView().byId("idComboLoteMtech2").setEnabled(false);
						this.getView().byId("idPolloJabaMacho2").setEnabled(false);
						this.getView().byId("idCorralAtrapado2").setEnabled(false);
						this.getView().byId("idProveedorJaba22").setEnabled(false);
						this.getView().byId("idAgregarAtrapado2").setEnabled(false);
					}
					if (this.idSeccionSAP === "2") {
						this.loteMtcheSelectionChange();
						this.loteMtcheSelectionChange2();
					}
				} else {
					this.getView().byId("idAgregarAtrapado").setEnabled(false);
					model.setProperty("/ordeIngSeleccionadoGranja", []);
					model.setProperty("/listTablaAtrapadoAgregado", []);
					model.setProperty("/listaGalpon", []);
					model.setProperty("/listaLoteMtche", []);
					this.getView().byId("idGalponAtrapado").setValue("");
					// this.getView().byId("idLoteMtechJaba").setValue("");
					this.pathAtrapado = null;
					// this.getView().byId("idLoteMtechAtrapado").setEnabled(false);
					this.getView().byId("idPesoPromM").setEnabled(false);
					this.getView().byId("idCantCerdos").setEnabled(false);
					this.getView().byId("idComboLoteMtech").setEnabled(false);
					this.getView().byId("idComboLoteMtech2").setEnabled(false);
					this.getView().byId("idPesoPromH").setEnabled(false);
					this.getView().byId("idPolloJabaHembra").setEnabled(false);
					this.getView().byId("idCantJabaHembra").setEnabled(false);
					this.getView().byId("idCantJabaMacho").setEnabled(false);
					this.getView().byId("DTPATR3").setEnabled(false);
					this.getView().byId("DTPATR4").setEnabled(false);
					this.getView().byId("idGalponAtrapado").setEnabled(false);
					this.getView().byId("idProductoAtrapado").setEnabled(false);
					this.getView().byId("idPolloJabaMacho").setEnabled(false);
					this.getView().byId("idCorralAtrapado").setEnabled(false);
					this.getView().byId("idProveedorJaba2").setEnabled(false);
					this.getView().byId("idPesoReferencialCerdo2").setEnabled(false);
					this.getView().byId("idPesoReferencialCerdo").setEnabled(false);
					this.getView().byId("idPesoPromM2").setEnabled(false);
					this.getView().byId("idPesoPromH2").setEnabled(false);
					this.getView().byId("idPolloJabaHembra2").setEnabled(false);
					this.getView().byId("idCantJabaHembra2").setEnabled(false);
					this.getView().byId("idCantJabaMacho2").setEnabled(false);
					this.getView().byId("idCantCerdos2").setEnabled(false);
					this.getView().byId("DTPATR32").setEnabled(false);
					this.getView().byId("DTPATR42").setEnabled(false);
					this.getView().byId("idGalponAtrapado2").setEnabled(false);
					this.getView().byId("idProductoAtrapado2").setEnabled(false);
					this.getView().byId("idPolloJabaMacho2").setEnabled(false);
					this.getView().byId("idCorralAtrapado2").setEnabled(false);
					this.getView().byId("idProveedorJaba22").setEnabled(false);
					this.getView().byId("idAgregarAtrapado2").setEnabled(false);
				}
			},
			evtRowGranja2: function (evt, accion) {
				try {
					console.log("evtRowGranja2");
					var model = this.getView().getModel();
					var orgAtrapadoGranja = model.getProperty("/orgAtrapadoGranja");
					if (evt.getSource().getSelectedIndices().length !== 0 || evt === 0) {
						var objeto = evt.getSource().getSelectedIndices()[0];
						var idNum = objeto;
						objeto = orgAtrapadoGranja[objeto];
						console.log("OBJETO GRANJa");
						console.log(objeto);
						var vector = [];
						var llave = {};
						llave = objeto;
						vector.push(llave);
						this.EditarGranja = objeto;
						model.setProperty("/ordeIngSeleccionadoGranja", vector);
						this.getView().byId("idAgregarCaptura").setEnabled(true);
						this.pathAtrapado = "/orgAtrapadoGranja/" + idNum;
						var detalleAtrapado = objeto.DETALLE;
						model.setProperty("/listTablaAtrapadoAgregado", detalleAtrapado);
						if (accion === "crear") {
							this.galpponSelectionChange(objeto.FARMNO, "idGalponAtrapadoC"); //WARD
						} else {
							this.galpponSelectionChange2(objeto.FARMNO, "idGalponAtrapadoC2"); //WARD
							var combobox = this.getView().byId("idProductoAtrapadoC2");
							var firstItem = combobox.getItems()[0];
							combobox.setSelectedItem(firstItem, true);
						}
						// this.getView().byId("idLoteMtechAtrapado").setEnabled(true);

						console.log(llave);
						if (objeto.DOCUMENTO === "") {
							console.log("ENTRO DOCUMENTO");
							this.getView().byId("idProductoAtrapadoC").setEnabled(true);
							this.getView().byId("idGalponAtrapadoC").setEnabled(true);
							this.getView().byId("idProveedorJaba222").setEnabled(true);
							this.getView().byId("idCorralAtrapadoC").setEnabled(true);
							this.getView().byId("DTPATR3C").setEnabled(true);
							this.getView().byId("DTPATR4C").setEnabled(true);
							this.getView().byId("idCantJabaCap").setEnabled(true);
							this.getView().byId("idPesoPromMCap").setEnabled(true);
							this.getView().byId("idPolloJabaCap").setEnabled(true);

							this.getView().byId("idProductoAtrapadoC2").setEnabled(true);
							this.getView().byId("idGalponAtrapadoC2").setEnabled(true);
							this.getView().byId("idProveedorJaba2222").setEnabled(true);
							this.getView().byId("idCorralAtrapadoC2").setEnabled(true);
							this.getView().byId("DTPATR3C2").setEnabled(true);
							this.getView().byId("DTPATR4C2").setEnabled(true);
							this.getView().byId("idCantJabaCap2").setEnabled(true);
							this.getView().byId("idPesoPromMCap2").setEnabled(true);
							this.getView().byId("idPolloJabaCap2").setEnabled(true);
							if (this.idSeccionSAP === "4") {
								if (accion === "crear") {
									this.selectProductoAtrapadoC();
								} else {
									this.selectProductoAtrapadoC2();
								}
							} else {
								this.selectProductoAtrapado();
							}

							this.getView().byId("idAgregarCaptura2").setEnabled(true);

							//	this.getView().byId("idColumnElimDetCap").setVisible(true);

						} else {

							this.getView().byId("idProductoAtrapadoC").setEnabled(false);
							this.getView().byId("idGalponAtrapadoC").setEnabled(false);
							this.getView().byId("idProveedorJaba222").setEnabled(false);
							this.getView().byId("idCorralAtrapadoC").setEnabled(false);
							this.getView().byId("DTPATR3C").setEnabled(false);
							this.getView().byId("DTPATR4C").setEnabled(false);
							this.getView().byId("idCantJabaCap").setEnabled(false);
							this.getView().byId("idPesoPromMCap").setEnabled(false);
							this.getView().byId("idPolloJabaCap").setEnabled(false);

							this.getView().byId("idProductoAtrapadoC2").setEnabled(false);
							this.getView().byId("idGalponAtrapadoC2").setEnabled(false);
							this.getView().byId("idProveedorJaba2222").setEnabled(false);
							this.getView().byId("idCorralAtrapadoC2").setEnabled(false);
							this.getView().byId("DTPATR3C2").setEnabled(false);
							this.getView().byId("DTPATR4C2").setEnabled(false);
							this.getView().byId("idCantJabaCap2").setEnabled(false);
							this.getView().byId("idPesoPromMCap2").setEnabled(false);
							this.getView().byId("idPolloJabaCap2").setEnabled(false);

							this.getView().byId("idAgregarCaptura2").setEnabled(false);

							this.getView().byId("idColumnElimDetCap").setVisible(false);
						}
					} else {
						this.getView().byId("idAgregarCaptura").setEnabled(false);
						model.setProperty("/ordeIngSeleccionadoGranja", []);
						model.setProperty("/listTablaAtrapadoAgregado", []);
						model.setProperty("/listaGalpon", []);
						model.setProperty("/listaLoteMtche", []);
						this.getView().byId("idGalponAtrapadoC").setValue("");
						// this.getView().byId("idLoteMtechJaba").setValue("");
						this.pathAtrapado = null;
						// this.getView().byId("idLoteMtechAtrapado").setEnabled(false);
						this.getView().byId("idProductoAtrapadoC").setEnabled(false);
						this.getView().byId("idGalponAtrapadoC").setEnabled(false);
						this.getView().byId("idProveedorJaba222").setEnabled(false);
						this.getView().byId("idCorralAtrapadoC").setEnabled(false);
						this.getView().byId("DTPATR3C").setEnabled(false);
						this.getView().byId("DTPATR4C").setEnabled(false);
						this.getView().byId("idCantJabaCap").setEnabled(false);
						this.getView().byId("idPesoPromMCap").setEnabled(false);
						this.getView().byId("idPolloJabaCap").setEnabled(false);

						this.getView().byId("idProductoAtrapadoC2").setEnabled(false);
						this.getView().byId("idGalponAtrapadoC2").setEnabled(false);
						this.getView().byId("idProveedorJaba2222").setEnabled(false);
						this.getView().byId("idCorralAtrapadoC2").setEnabled(false);
						this.getView().byId("DTPATR3C2").setEnabled(false);
						this.getView().byId("DTPATR4C2").setEnabled(false);
						this.getView().byId("idCantJabaCap2").setEnabled(false);
						this.getView().byId("idPesoPromMCap2").setEnabled(false);
						this.getView().byId("idPolloJabaCap2").setEnabled(false);

						this.getView().byId("idAgregarCaptura2").setEnabled(false);

					}
				} catch (err) {
					console.log(err);
				}
			},
			evtRowJabas: function (evt) {
				this.sCheckCerrado = "true";
				var model = this.getView().getModel();
				var orgJabasGranja = model.getProperty("/orgJabasGranja");
				if (evt.getSource().getSelectedIndices().length !== 0) {
					var objeto = evt.getSource().getSelectedIndices()[0];
					var idNum = objeto;
					objeto = orgJabasGranja[objeto];
					var vector = [];
					var llave = {};
					llave = objeto;
					vector.push(llave);
					model.setProperty("/ordeIngSeleccionadoGranja", vector);
					this.getView().byId("idAgregarJabaDet").setEnabled(true);
					this.pathJabas = "/orgJabasGranja/" + idNum;
					var detalleAtrapado = objeto.DETALLE;
					model.setProperty("/listTablaJabaAgregado", detalleAtrapado);

					this.galpponSelectionChange(objeto.FARMNO, "idGalponJabas");

					//	this.granjaglob = objeto.FARMNO;

					this.getView().byId("idGalponJabas").setEnabled(true);
					this.getView().byId("idProductoJabas").setEnabled(true);
					this.getView().byId("DTPATR3J").setEnabled(true);
					this.getView().byId("DTPATR4J").setEnabled(true);
					this.getView().byId("idCantJabaMacho2Crear").setEnabled(true);
					this.getView().byId("idPolloJabaMacho2Crear").setEnabled(true);
					this.getView().byId("idcorralJabas").setEnabled(true);
					this.getView().byId("idPesoPromHJ").setEnabled(true);
					this.getView().byId("idSexoJaba").setEnabled(true);
					this.getView().byId("idCheckBoxDescarte").setEnabled(true);
					this.getView().byId("idProveedorJaba").setEnabled(true);

					// this.getView().byId("idLoteMtechJaba").setEnabled(true);
				} else {
					this.getView().byId("idAgregarJabaDet").setEnabled(false);
					model.setProperty("/ordeIngSeleccionadoGranja", []);
					model.setProperty("/listTablaJabaAgregado", []);
					model.setProperty("/listaGalpon", []);
					model.setProperty("/listaLoteMtche", []);
					this.getView().byId("idGalponJabas").setValue("");
					//this.getView().byId("idLoteMtechJaba").setValue("");
					this.pathJabas = null;
					this.getView().byId("idGalponJabas").setEnabled(false);
					this.getView().byId("idProductoJabas").setEnabled(false);
					this.getView().byId("DTPATR3J").setEnabled(false);
					this.getView().byId("DTPATR4J").setEnabled(false);
					this.getView().byId("idCantJabaMacho2Crear").setEnabled(false);
					this.getView().byId("idPolloJabaMacho2Crear").setEnabled(false);
					this.getView().byId("idCheckBoxDescarte").setEnabled(false);
					//this.getView().byId("idPesoPromMJ").setEnabled(false);
					this.getView().byId("idcorralJabas").setEnabled(false);
					this.getView().byId("idPesoPromHJ").setEnabled(false);
					this.getView().byId("idSexoJaba").setEnabled(false);
					this.getView().byId("idProveedorJaba").setEnabled(false);
					// this.getView().byId("idLoteMtechJaba").setEnabled(false);
				}
			},
			evtRowJabas2: function (evt) {
				this.sCheckCerrado = "true";
				var model = this.getView().getModel();
				var orgJabasGranja = model.getProperty("/orgJabasGranja");
				if (evt.getSource().getSelectedIndices().length !== 0) {
					var objeto = evt.getSource().getSelectedIndices()[0];
					var idNum = objeto;
					objeto = orgJabasGranja[objeto];
					this.EditarGranja = objeto;
					var vector = [];
					var llave = {};
					llave = objeto;
					vector.push(llave);
					model.setProperty("/ordeIngSeleccionadoGranja", vector);
					this.getView().byId("idAgregarJabaDet01").setEnabled(true);
					this.pathJabas = "/orgJabasGranja/" + idNum;
					var detalleAtrapado = objeto.DETALLE;
					var combobox = this.getView().byId("idProductoJabas01");
					combobox.getBinding("items").refresh(true);
					var firstItem = combobox.getItems()[0];
					combobox.setSelectedItem(firstItem, true);
					combobox = this.getView().byId("idSexoJaba01");
					combobox.getBinding("items").refresh(true);
					firstItem = combobox.getItems()[0];
					combobox.setSelectedItem(firstItem, true);
					combobox = this.getView().byId("idProveedorJaba01");
					combobox.getBinding("items").refresh(true);
					firstItem = combobox.getItems()[0];
					combobox.setSelectedItem(firstItem, true);
					var fecha01 = new Date();
					this.getView().byId("DTPATR4J01").setDateValue(fecha01);
					var fecha02 = new Date();
					this.getView().byId("DTPATR3J01").setDateValue(fecha02);
					this.getView().byId("idPolloJabaMacho2Crear01").setValue("0");
					this.getView().byId("idCantJabaMacho2Crear01").setValue("0");
					this.getView().byId("idPesoPromHJ01").setValue("0");

					model.setProperty("/listTablaJabaAgregado", detalleAtrapado);

					this.galpponSelectionChange(objeto.FARMNO, "idGalponJabas01");

					//	this.granjaglob = objeto.FARMNO;

					this.getView().byId("idGalponJabas01").setEnabled(true);
					this.getView().byId("idProductoJabas01").setEnabled(true);
					this.getView().byId("DTPATR3J01").setEnabled(true);
					this.getView().byId("DTPATR4J01").setEnabled(true);
					this.getView().byId("idCantJabaMacho2Crear01").setEnabled(true);
					this.getView().byId("idPolloJabaMacho2Crear01").setEnabled(true);
					this.getView().byId("idcorralJabas01").setEnabled(true);
					this.getView().byId("idPesoPromHJ01").setEnabled(true);
					this.getView().byId("idSexoJaba01").setEnabled(true);
					this.getView().byId("idProveedorJaba01").setEnabled(true);
					this.getView().byId("idCheckBoxDescarteE").setEnabled(true);
					// this.getView().byId("idLoteMtechJaba").setEnabled(true);
				} else {
					this.getView().byId("idAgregarJabaDet01").setEnabled(false);
					model.setProperty("/ordeIngSeleccionadoGranja", []);
					model.setProperty("/listTablaJabaAgregado", []);
					model.setProperty("/listaGalpon", []);
					model.setProperty("/listaLoteMtche", []);
					this.getView().byId("idGalponJabas01").setValue("");
					//this.getView().byId("idLoteMtechJaba").setValue("");
					this.pathJabas = null;
					this.getView().byId("idGalponJabas01").setEnabled(false);
					this.getView().byId("idProductoJabas01").setEnabled(false);
					this.getView().byId("DTPATR3J01").setEnabled(false);
					this.getView().byId("DTPATR4J01").setEnabled(false);
					this.getView().byId("idCantJabaMacho2Crear01").setEnabled(false);
					this.getView().byId("idPolloJabaMacho2Crear01").setEnabled(false);
					//this.getView().byId("idPesoPromMJ").setEnabled(false);
					this.getView().byId("idcorralJabas01").setEnabled(false);
					this.getView().byId("idPesoPromHJ01").setEnabled(false);
					this.getView().byId("idSexoJaba01").setEnabled(false);
					this.getView().byId("idProveedorJaba01").setEnabled(false);
					this.getView().byId("idCheckBoxDescarteE").setEnabled(false);
					// this.getView().byId("idLoteMtechJaba").setEnabled(false);
				}
			},

			test_post: function () {

				var oModel = this.getView().getModel("myParam");
				//var v_usuario_login = oModel.getProperty("/usuario");
				//var urlAjax = url_ini + oModel.getProperty("/mandante") + "/sap/bc/zsmgw_smart/CUS/GET_USER_DATA/" + v_sociedad_login + "/" + v_usuario_login + "/0/0/0/0/0/0/0";

				//var urlAjax = "/DEV/sap/bc/zsd_sist_desp/ORDINCRI/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/0/0/0/0/0";
				var urlAjax = "/DEV/sap/bc/zsd_sist_desp/ORDINCRI/0/0/0/0/0/0/0";

				console.log('urlAjax'); console.log(urlAjax);

				$.ajax({
					type: "GET",
					//url: "https://montana-s-a--btp-qas-space-pclim-approuter.cfapps.br10.hana.ondemand.com/dev120/sap/bc/zsmgw_smart/CUS/GET_USER_DATA/1100/oherrera/0/0/0/0/0/0/0",
					url: urlAjax,
					async: false,
					headers: {
						ContentType: 'application/json',
						Accept: 'application/json',
						cache: false,
						'X-CSRF-Token': 'Fetch'
					},
					success: function (result, textStatus, request) {
						console.log('result onBeforeRendering'); console.log(result);
						var v_token = request.getResponseHeader('X-CSRF-Token');
						console.log('v_token recibido', v_token);

						var ITAB = [];
						var llaveOrdenIngreso = {};
						llaveOrdenIngreso.ID = "ORDINCRI";
						ITAB.push(llaveOrdenIngreso);
						ITAB = JSON.stringify(ITAB);

						$.ajax(urlAjax, {
							//$.ajax("https://montana-s-a--btp-qas-space-pclim-approuter.cfapps.br10.hana.ondemand.com/dev120/sap/bc/zsmgw_smart/CUS/GET_USER_DATA/1100/oherrera/0/0/0/0/0/0/0", {    
							type: 'POST',
							credentials: "same-origin",
							data: ITAB,
							headers: {
								"X-Requested-With": "XMLHttpRequest",
								"Content-Type": "application/json",
								"X-CSRF-Token": v_token
							},
							beforeSend: function (xhr) {
								xhr.setRequestHeader('X-CSRF-Token', v_token);
								//xhr.setRequestHeader('X-CSRF-Token', model.getProperty("/token"));	
							},
							success: function (response) {
								console.log('response');
								console.log(response);
							}.bind(this),
							error: function (error) {
								console.log('error');
								console.log(error);
							}.bind(this)
						});

					},
					error: function (error) {
						console.log(error);
						console.log("test");
					}
				});

			},
			btnInsertar2: function () {
				console.log("entra");
				var model = this.getView().getModel();
				sap.ui.getCore().setModel(model);

				var oOpcionSecOpc = ""; //2023-0035-20230321
				if (this.gOpcionSecEsc === "x") { //2023-0035-20230321
					oOpcionSecOpc = "{NAME1}";
				} else {
					oOpcionSecOpc = "{NAME1} - {KUNNR} - {STREET}";
				}

				var oDialogInsOrdenIngreso = new sap.m.Dialog("idDialogInsOrdenIngreso", {
					title: "Crear Orden de Ingreso",
					icon: "sap-icon://write-new",
					contentWidth: "800px",
					type: "Message",
					content: [
						new sap.m.Label({
							text: "Transportista:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							text: "Vehículo:",
							width: "48%"
						}),
						new sap.m.ComboBox({ // AQUI TRANSPORTISTA
							id: "idOIComboBoxTransportista",
							placeholder: "Seleccione transportista", // string
							valueStateText: "Se requiere seleccionar un transportista válido.",
							items: {
								path: "/TransportistaDialog",
								template: new sap.ui.core.Item({
									key: "{LIFNR}",
									text: "{NAME1} - {STCD1}"
								})
							},
							selectionChange: function (evt) {

								this.vehiculoselectionChange();
								this.carretaselectionChange();
							}.bind(this),
							width: "48%"
						}),

						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.ComboBox({
							id: "idOIComboBoxVehiculo",
							valueStateText: "Se requiere seleccionar un vehículo válido.",
							placeholder: "Seleccione vehículo ...", // string
							items: {
								path: "/vehiculoDialog",
								template: new sap.ui.core.Item({
									key: "{PLACA}",
									text: "{PLACA}"
								})
							},
							change: function (evt) {
								this.vehiculoselectionPropuestoChange();
							}.bind(this),
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "100%"
						}),
						new sap.m.Label({
							id: "idLabelConductor",
							text: "Conductor:",
							width: "31%"
						}),
						new sap.m.CheckBox({
							id: "idCheckBox",
							valueState: "Warning",
							selected: true,
							text: "Habilitado",
							select: function (evt) {
								var seleccionado = evt.getSource().getSelected();
								if (seleccionado) {
									sap.ui.getCore().byId("idLabelConductor").setText("Conductor:");
									sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(true);
									sap.ui.getCore().byId("idLicenciaM").setVisible(false);
									sap.ui.getCore().byId("idEspacio").setVisible(false);
									sap.ui.getCore().byId("idNombreConductorM").setVisible(false);
									sap.ui.getCore().byId("idEspacio2").setWidth("7%");
									evt.getSource().setText("Habilitado");
								} else {
									sap.ui.getCore().byId("idLabelConductor").setText("Licencia - Nombre del conductor:");
									sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(false);
									sap.ui.getCore().byId("idEspacio2").setWidth("4%");
									sap.ui.getCore().byId("idLicenciaM").setVisible(true);
									sap.ui.getCore().byId("idEspacio").setVisible(true);
									sap.ui.getCore().byId("idNombreConductorM").setVisible(true);
									evt.getSource().setText("Deshabilitado");
								}
							}
						}),
						// ]}),
						new sap.m.Label({
							id: "idEspacio2",
							text: "",
							width: "7%"
						}),
						new sap.m.Label({
							text: "Carreta:",
							width: "46%"
						}),
						new sap.m.Input({
							visible: false,
							id: "idLicenciaM",
							maxLength: 20,
							width: "23%",
							placeholder: "Licencia de conducir (20) ..."
						}),
						new sap.m.Label({
							visible: false,
							id: "idEspacio",
							text: "",
							width: "2%"
						}),
						new sap.m.Input({
							visible: false,
							id: "idNombreConductorM",
							maxLength: 60,
							width: "23%",
							placeholder: "Nombre de conductor (60) ..."
						}),
						new sap.m.ComboBox({ // AQUI CONDUCTOR
							id: "idOIComboBoxConductor",
							valueStateText: "Se requiere seleccionar un conductor válido.",
							placeholder: "Seleccione conductor ...", // string
							items: {
								path: "/ConductoresDialog",
								template: new sap.ui.core.Item({
									key: "{LIFNR}",
									text: "{NAME1} - {LIFNR}"
								})
							},
							selectionChange: function (evt) { },
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.ComboBox({
							id: "idOIComboBoxCarreta",
							valueStateText: "Se requiere seleccionar una carreta válida.",
							placeholder: "Seleccione carreta ...", // string
							items: {
								path: "/CarretaDialog",
								template: new sap.ui.core.Item({
									key: "{PLACA}",
									text: "{PLACA}"
								})
							},
							selectionChange: function (evt) { },
							width: "48%"
						}),

						new sap.m.Label({
							text: "",
							width: "100%"
						}),
						new sap.m.Label({
							text: "Fecha de Registro:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							text: "Fecha de Despacho:",
							width: "48%"
						}),
						new sap.m.DatePicker("idFechaRegistro", {
							valueStateText: "El campo fecha de registro no debe estar vacío.",
							valueFormat: "yyyyMMdd",
							displayFormat: "dd/MM/yyyy",
							dateValue: new Date(),
							required: true,
							width: "48%",
							editable: false
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.DatePicker("idFechaDespacho", {
							valueStateText: "El campo fecha de despacho no debe estar vacío.",
							valueFormat: "yyyyMMdd",
							displayFormat: "dd/MM/yyyy",
							dateValue: new Date(),
							required: true,
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "100%"
						}),
						new sap.m.Label({
							text: "Cliente",
							id: "idLabelCliente",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							text: "Estado",
							width: "48%"
						}),
						new sap.m.ComboBox({ // AQUI CLIENTE
							id: "idOIComboBoxCliente",
							valueStateText: "Se requiere seleccionar un cliente válido.",
							placeholder: "Seleccione cliente ...", // string
							items: {
								path: "/ClienteDialog",
								template: new sap.ui.core.Item({
									key: "{KUNNR}",
									text: oOpcionSecOpc //2023-0035-20230321
								})
							},
							selectionChange: function (evt) { },
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.ObjectStatus({
							text: "EN PROCESO",
							state: "Warning",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "100%"
						}),
						new sap.m.Label({
							text: "Observaciones:",
							width: "75%"
						}),
						new sap.m.CheckBox({
							id: "idCheckBox2",
							valueState: "Warning",
							selected: false,
							text: "Regularización",
							select: function (evt) { }
						}),
						new sap.m.TextArea("idObservaciones", {
							value: "",
							rows: 4,
							maxLength: 250,
							width: "100%",
							placeholder: "Ingrese alguna observación (250) ..."
						})
					],
					beginButton: new sap.m.Button("btnOIGuardar", {
						icon: "sap-icon://save",
						text: "Guardar",
						visible: true,
						press: function () {

							sap.ui.getCore().byId("btnOIGuardar").setEnabled(false);
							var canContinue = true;
							var fechas = [
								sap.ui.getCore().byId("idFechaRegistro"),
								sap.ui.getCore().byId("idFechaDespacho")
							];
							var fechas2 = [
								sap.ui.getCore().byId("idFechaRegistro"),
								sap.ui.getCore().byId("idFechaDespacho")
							];
							var selects = [
								sap.ui.getCore().byId("idOIComboBoxVehiculo"),
								// sap.ui.getCore().byId("idOIComboBoxConductor"),
								sap.ui.getCore().byId("idOIComboBoxTransportista")
							];
							var seleccionado = sap.ui.getCore().byId("idCheckBox").getSelected();
							if (seleccionado) {
								selects.push(sap.ui.getCore().byId("idOIComboBoxConductor"));
							} else {
								fechas.push(sap.ui.getCore().byId("idLicenciaM"));
								fechas.push(sap.ui.getCore().byId("idNombreConductorM"));
							}
							// if(this.idEscenarioSAP !== "8"){
							// 	selects.push(sap.ui.getCore().byId("idOIComboBoxCarreta"));
							// }
							if (this.idEscenarioSAP !== "3" && this.idEscenarioSAP !== "4" && this.idSeccionSAP !== "5" && this.idSeccionSAP !== "4") {
								if (this.idEscenarioSAP === "8" && this.idSeccionSAP === "2") { } else {
									selects.push(sap.ui.getCore().byId("idOIComboBoxCliente"));
								}
							}
							jQuery.each(fechas, function (i, fecha) {
								if (!fecha.getValue()) {
									fecha.setValueState("Error");
									canContinue = false;
								} else {
									fecha.setValueState("None");
								}
							});
							jQuery.each(fechas2, function (i, fecha) {
								var fechaValor = fecha.getValue();
								var RegExpression = /[0-9]|\./;
								if (!RegExpression.test(fechaValor)) {
									fecha.setValueState("Error");
									canContinue = false;
								} else {
									if (fechaValor.length === 8) {
										fecha.setValueState("None");
									} else {
										fecha.setValueState("Error");
										canContinue = false;
									}
								}
							});
							jQuery.each(selects, function (i, select) {
								if (!select.getSelectedItem()) {
									select.setValueState("Error");
									canContinue = false;
								} else {
									select.setValueState("None");
								}
							});
							if (canContinue) {
								var mensaje = "";
								var visibleCombo = sap.ui.getCore().byId("idOIComboBoxCliente").getVisible();
								if (visibleCombo) {
									var clienteRuc = sap.ui.getCore().byId("idOIComboBoxCliente").getSelectedItem().getBindingContext().getObject().STCD1;
									if (clienteRuc === "" || clienteRuc === undefined || clienteRuc === null) {
										canContinue = false;
										mensaje = "Error: El cliente seleccionado no cuenta ni con RUC ni con DNI, registre en el maestro.";
									}
								}
								var transportistaRuc = sap.ui.getCore().byId("idOIComboBoxTransportista").getSelectedItem().getBindingContext().getObject().STCD1;
								if (transportistaRuc === "" || transportistaRuc === undefined || transportistaRuc === null) {
									canContinue = false;
									mensaje = "Error: El transportista seleccionado no cuenta ni con RUC ni con DNI, registre en el maestro.";
								}
								if (canContinue) {
									oDialogInsOrdenIngreso.setBusy(true);

									var ITAB = [];
									var llaveOrdenIngreso = {};
									llaveOrdenIngreso.ID = "ORDINCRI";
									llaveOrdenIngreso.PROCESO = "";
									if (this.idEscenarioSAP !== "3" && this.idEscenarioSAP !== "4" && this.idSeccionSAP !== "5") {
										if (this.idEscenarioSAP === "8" && this.idSeccionSAP === "2") {
											llaveOrdenIngreso.KUNNR = "";
										} else {
											llaveOrdenIngreso.KUNNR = sap.ui.getCore().byId("idOIComboBoxCliente").getSelectedItem().getKey();
										}
									} else {
										llaveOrdenIngreso.KUNNR = "";
									}

									llaveOrdenIngreso.FEC_DESPACHO = sap.ui.getCore().byId("idFechaDespacho").getValue();
									llaveOrdenIngreso.FEC_REGISTRO = sap.ui.getCore().byId("idFechaRegistro").getValue();
									if (seleccionado) {
										llaveOrdenIngreso.CONDUCTOR = sap.ui.getCore().byId("idOIComboBoxConductor").getSelectedItem().getKey();
										llaveOrdenIngreso.LICENCIA_M = "";
										llaveOrdenIngreso.NOMBRE_C_M = "";
									} else {
										llaveOrdenIngreso.CONDUCTOR = "";
										llaveOrdenIngreso.LICENCIA_M = sap.ui.getCore().byId("idLicenciaM").getValue();
										llaveOrdenIngreso.NOMBRE_C_M = sap.ui.getCore().byId("idNombreConductorM").getValue();
									}
									llaveOrdenIngreso.TRANSPORTISTA = sap.ui.getCore().byId("idOIComboBoxTransportista").getSelectedItem().getKey();
									llaveOrdenIngreso.VEHICULO = sap.ui.getCore().byId("idOIComboBoxVehiculo").getSelectedItem().getKey();
									var item = sap.ui.getCore().byId("idOIComboBoxCarreta").getSelectedItem();
									if (item !== null && item !== undefined && item !== "") {
										llaveOrdenIngreso.CARRETA = item.getKey();
									} else {
										llaveOrdenIngreso.CARRETA = "";
									}

									llaveOrdenIngreso.TIPO = "";
									llaveOrdenIngreso.ESTADO = "";
									llaveOrdenIngreso.COMENTARIO = sap.ui.getCore().byId("idObservaciones").getValue();
									llaveOrdenIngreso.ERNAM = "";
									llaveOrdenIngreso.ERDAT = "";
									llaveOrdenIngreso.ERZET = "";
									llaveOrdenIngreso.AENAM = "";
									llaveOrdenIngreso.AEDAT = "";
									llaveOrdenIngreso.AEZET = "";

									if (this.idSeccionSAP !== "5") {
										var seleccionado = sap.ui.getCore().byId("idCheckBox2").getSelected();
										if (seleccionado) {
											llaveOrdenIngreso.IND_REG = "X";
										} else {
											llaveOrdenIngreso.IND_REG = "";
										}
									} else {
										llaveOrdenIngreso.IND_REG = "";
									}



									ITAB.push(llaveOrdenIngreso);
									ITAB = JSON.stringify(ITAB);

									//jcl
									//var texto = "/DEV/sap/bc/zsd_sist_desp/ORDINCRI/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" + null + "/" + null + "/" + null;
									var texto = "/DEV/sap/bc/zsd_sist_desp/ORDINCRI/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/0/0/0/0/0";

									console.log('texto');
									console.log(texto);

									$.ajax(texto, {
										type: 'GET',
										async: false,
										beforeSend: function (xhr, c, d) {
											xhr.setRequestHeader('X-CSRF-Token', "Fetch");
											console.log("xhr");
											console.log(xhr);
										},
										complete: function (xhr) {
											console.log('xhr');
											console.log(xhr);
											var token = xhr.getResponseHeader("x-csrf-token");
											console.log("token", token);
											console.log("token2", model.getProperty("/token"));
											console.log("headers", xhr.getAllResponseHeaders());

											$.ajax(texto, {
												type: 'POST',
												data: ITAB,
												headers: {
													"X-Requested-With": "XMLHttpRequest",
													"Content-Type": "application/json",
													"X-CSRF-Token": token
												},
												beforeSend: function (xhr) {
													xhr.setRequestHeader('X-CSRF-Token', token);
													//xhr.setRequestHeader('X-CSRF-Token', model.getProperty("/token"));	
												},
												success: function (response) {
													try {
														var llave = {};
														var vector = [];
														for (var r = 0; r < response.ITAB.length; r++) {
															llave = {};
															if (response.ITAB[r].MSGTYP === "S") {
																llave.type = "Success";
																llave.title = "Mensaje de éxito";
															} else if (response.ITAB[r].MSGTYP === "W") {
																llave.type = "Warning";
																llave.title = "Mensaje de alerta";
															} else {
																llave.type = "Error";
																llave.title = "Mensaje de error";
															}
															llave.id = response.ITAB[r].ID;
															llave.subtitle = response.ITAB[r].MSG;
															vector.push(llave);
														}
														model.setProperty("/ERRORES2", vector);
														sap.ui.core.BusyIndicator.hide();
														this.handleMessageViewPress();

													} catch (err) {
														console.log(err);
														var dialog2 = new sap.m.Dialog({
															title: 'Éxito',
															type: 'Message',
															state: 'Success',
															content: new sap.m.Text({
																text: "Se realizó la creación de Orden de Ingreso con éxito."
															}),
															beginButton: new sap.m.Button({
																text: 'Aceptar',
																press: function () {
																	this.getView().byId("idTableAtrapadoAgregar").getBinding("rows").refresh(true);
																	this.busqueda();
																	dialog2.close();
																}.bind(this)
															}),
															afterClose: function () {
																dialog2.destroy();
															}
														});
														dialog2.open();
													}
													oDialogInsOrdenIngreso.setBusy(false);
													sap.ui.getCore().byId("btnOIGuardar").setEnabled(true);
													oDialogInsOrdenIngreso.close();
												}.bind(this),
												error: function (response) {
													console.log(response);
													this.generarMensajeError2(response);
													oDialogInsOrdenIngreso.setBusy(false);
													sap.ui.getCore().byId("btnOIGuardar").setEnabled(true);
												}.bind(this)
											});
										}.bind(this),
										success: function (result, textStatus, request) {
											console.log('result');
											console.log(result);
											console.log('textStatus');
											console.log(textStatus);
											console.log('request');
											console.log(request);
											console.log(request.getAllResponseHeaders());

										},
										error: function (response) {
											sap.ui.getCore().byId("btnOIGuardar").setEnabled(true);
											oDialogInsOrdenIngreso.setBusy(false);
											console.log(response);
										}.bind(this)
									});

									//	oDialogInsOrdenIngreso.close();
								} else {
									sap.ui.getCore().byId("btnOIGuardar").setEnabled(true);
									var dialog = new sap.m.Dialog({
										title: "Error",
										type: "Message",
										state: "Error",
										content: new sap.m.Text({
											text: mensaje
										}),
										beginButton: new sap.m.Button({
											text: "Aceptar",
											type: "Emphasized",
											press: function () {
												dialog.close();
												dialog.destroy();

											}
										}),
										afterClose: function () {
											dialog.destroy();
										}
									});

									dialog.open();
									oDialogInsOrdenIngreso.setBusy(false);
								}
							} else {
								sap.ui.getCore().byId("btnOIGuardar").setEnabled(true);
								var dialog = new sap.m.Dialog({
									title: "Alerta",
									type: "Message",
									state: "Warning",
									content: new sap.m.Text({
										text: "Se requiere seleccionar todos los campos."
									}),
									beginButton: new sap.m.Button({
										text: "Aceptar",
										type: "Emphasized",
										press: function () {
											dialog.close();
											dialog.destroy();

										}
									}),
									afterClose: function () {
										dialog.destroy();
									}
								});

								dialog.open();
								oDialogInsOrdenIngreso.setBusy(false);
							}
						}.bind(this)
					}),
					endButton: new sap.m.Button({
						icon: "sap-icon://cancel",
						text: "Regresar",
						press: function () {
							oDialogInsOrdenIngreso.close();
						}
					}),
					afterClose: function () {
						oDialogInsOrdenIngreso.destroy();
					},
					afterOpen: function () {
						oDialogInsOrdenIngreso.setBusy(true);
						var selects = [
							sap.ui.getCore().byId("idOIComboBoxCliente"),
							sap.ui.getCore().byId("idOIComboBoxConductor"),
							sap.ui.getCore().byId("idOIComboBoxTransportista")
							// sap.ui.getCore().byId("idOIComboBoxCarreta"),
						];
						var firstItem;
						jQuery.each(selects, function (i, select) {
							select.getBinding("items").refresh(true);
							firstItem = select.getItems()[0];
							select.setSelectedItem(firstItem, true);
						});
						this.vehiculoselectionChange();
						this.carretaselectionChange();
						if (this.idEscenarioSAP === "3" || this.idEscenarioSAP === "4") {
							sap.ui.getCore().byId("idLabelCliente").setVisible(false);
							sap.ui.getCore().byId("idOIComboBoxCliente").setVisible(false);
						} else if (this.idSeccionSAP === "5") {
							sap.ui.getCore().byId("idCheckBox2").setVisible(false);
							sap.ui.getCore().byId("idLabelCliente").setVisible(false);
							sap.ui.getCore().byId("idOIComboBoxCliente").setVisible(false);
						} else if (this.idSeccionSAP === "4") {
							sap.ui.getCore().byId("idLabelCliente").setVisible(false);
							sap.ui.getCore().byId("idOIComboBoxCliente").setVisible(false);
						} else if (this.idEscenarioSAP === "8" && this.idSeccionSAP === "2") {
							sap.ui.getCore().byId("idLabelCliente").setVisible(false);
							sap.ui.getCore().byId("idOIComboBoxCliente").setVisible(false);
						}
						oDialogInsOrdenIngreso.setBusy(false);
					}.bind(this)
				});

				oDialogInsOrdenIngreso.open();
			},
			btnActualizarOI: function (evt) {

				var objeto = evt.getSource().getBindingContext().getObject();
				if (objeto.IMPORTADO === "" || this.idSeccionSAP === "5") {
					var fechaDespacho = objeto.FEC_DESPACHO;
					fechaDespacho = fechaDespacho.split("-");
					var anoIngreso = fechaDespacho[0];
					var mesIngreso = fechaDespacho[1];
					var diaIngreso = fechaDespacho[2];

					var fechaDesPicker = new Date();
					mesIngreso = parseInt(mesIngreso.toString()) - 1;
					fechaDesPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));

					var fechaRegistro = objeto.FEC_REGISTRO;
					fechaRegistro = fechaRegistro.split("-");
					var anoIngreso = fechaRegistro[0];
					var mesIngreso = fechaRegistro[1];
					var diaIngreso = fechaRegistro[2];

					var fechaRegPicker = new Date();
					mesIngreso = parseInt(mesIngreso.toString()) - 1;
					fechaRegPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));

					var model = this.getView().getModel();
					sap.ui.getCore().setModel(model);
					var oDialogInsOrdenIngreso = new sap.m.Dialog("idDialogInsOrdenIngreso", {
						title: "Editar Orden de Ingreso",
						icon: "sap-icon://write-new",
						contentWidth: "800px",
						type: "Message",
						content: [
							new sap.m.Label({
								text: "Transportista:",
								width: "48%"
							}),
							new sap.m.Label({
								text: "",
								width: "4%"
							}),
							new sap.m.Label({
								text: "Vehículo:",
								width: "48%"
							}),
							new sap.m.ComboBox({
								id: "idOIComboBoxTransportista",
								placeholder: "Seleccione transportista", // string
								valueStateText: "Se requiere seleccionar un transportista válido.",
								items: {
									path: "/TransportistaDialog",
									template: new sap.ui.core.Item({
										key: "{LIFNR}",
										text: "{NAME1} - {STCD1}"
									})
								},
								selectionChange: function (evt) {
									this.vehiculoselectionChange();
									this.carretaselectionChange2();
								}.bind(this),
								width: "48%"
							}),

							new sap.m.Label({
								text: "",
								width: "4%"
							}),
							new sap.m.ComboBox({
								id: "idOIComboBoxVehiculo",
								valueStateText: "Se requiere seleccionar un vehículo válido.",
								placeholder: "Seleccione vehículo ...", // string
								items: {
									path: "/vehiculoDialog",
									template: new sap.ui.core.Item({
										key: "{PLACA}",
										text: "{PLACA}"
									})
								},
								change: function (evt) {

								},
								width: "48%"
							}),

							new sap.m.Label({
								text: "",
								width: "100%"
							}),
							new sap.m.Label({
								id: "idLabelConductor",
								text: "Conductor:",
								width: "31%"
							}),
							new sap.m.CheckBox({
								id: "idCheckBox",
								valueState: "Warning",
								selected: true,
								text: "Habilitado",
								select: function (evt) {
									var seleccionado = evt.getSource().getSelected();
									if (seleccionado) {
										sap.ui.getCore().byId("idLabelConductor").setText("Conductor:");
										sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(true);
										sap.ui.getCore().byId("idLicenciaM").setVisible(false);
										sap.ui.getCore().byId("idEspacio").setVisible(false);
										sap.ui.getCore().byId("idNombreConductorM").setVisible(false);
										sap.ui.getCore().byId("idEspacio2").setWidth("7%");
										evt.getSource().setText("Habilitado");
									} else {
										sap.ui.getCore().byId("idLabelConductor").setText("Licencia - Nombre del conductor:");
										sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(false);
										sap.ui.getCore().byId("idEspacio2").setWidth("4%");
										sap.ui.getCore().byId("idLicenciaM").setVisible(true);
										sap.ui.getCore().byId("idEspacio").setVisible(true);
										sap.ui.getCore().byId("idNombreConductorM").setVisible(true);
										evt.getSource().setText("Deshabilitado");
									}
								}
							}),
							// ]}),
							new sap.m.Label({
								id: "idEspacio2",
								text: "",
								width: "7%"
							}),
							new sap.m.Label({
								text: "Carreta:",
								width: "46%"
							}),
							new sap.m.Input({
								visible: false,
								id: "idLicenciaM",
								maxLength: 20,
								width: "23%",
								placeholder: "Licencia de conducir (20) ..."
							}),
							new sap.m.Label({
								visible: false,
								id: "idEspacio",
								text: "",
								width: "2%"
							}),
							new sap.m.Input({
								visible: false,
								id: "idNombreConductorM",
								maxLength: 60,
								width: "23%",
								placeholder: "Nombre de conductor (60) ..."
							}),
							new sap.m.ComboBox({
								id: "idOIComboBoxConductor",
								valueStateText: "Se requiere seleccionar un conductor válido.",
								placeholder: "Seleccione conductor ...", // string
								items: {
									path: "/ConductoresDialog",
									template: new sap.ui.core.Item({
										key: "{LIFNR}",
										text: "{NAME1} - {LIFNR}"
									})
								},
								selectionChange: function (evt) { },
								width: "48%"
							}),
							new sap.m.Label({
								text: "",
								width: "4%"
							}),
							new sap.m.ComboBox({
								id: "idOIComboBoxCarreta",
								valueStateText: "Se requiere seleccionar una carreta válida.",
								placeholder: "Seleccione carreta ...", // string
								items: {
									path: "/CarretaDialog",
									template: new sap.ui.core.Item({
										key: "{PLACA}",
										text: "{PLACA}"
									})
								},
								selectionChange: function (evt) { },
								width: "48%"
							}),
							new sap.m.Label({
								text: "",
								width: "100%"
							}),
							new sap.m.Label({
								text: "Fecha de Registro:",
								width: "48%"
							}),
							new sap.m.Label({
								text: "",
								width: "4%"
							}),
							new sap.m.Label({
								text: "Fecha de Despacho:",
								width: "48%"
							}),
							new sap.m.DatePicker("idFechaRegistro", {
								valueStateText: "El campo fecha de registro no debe estar vacío.",
								valueFormat: "yyyyMMdd",
								displayFormat: "dd/MM/yyyy",
								dateValue: fechaRegPicker,
								enabled: false,
								required: true,
								width: "48%"
							}),
							new sap.m.Label({
								text: "",
								width: "4%"
							}),
							new sap.m.DatePicker("idFechaDespacho", {
								valueStateText: "El campo fecha de despacho no debe estar vacío.",
								valueFormat: "yyyyMMdd",
								displayFormat: "dd/MM/yyyy",
								dateValue: fechaDesPicker,

								required: true,
								width: "48%"
							}),
							new sap.m.Label({
								text: "",
								width: "100%"
							}),
							new sap.m.Label({
								text: "Cliente",
								id: "idLabelCliente",
								width: "48%"
							}),
							new sap.m.Label({
								text: "",
								width: "4%"
							}),
							new sap.m.Label({
								text: "Estado:",
								width: "48%"
							}),
							new sap.m.ComboBox({
								id: "idOIComboBoxCliente",
								valueStateText: "Se requiere seleccionar un cliente válido.",
								placeholder: "Seleccione cliente ...", // string
								items: {
									path: "/ClienteDialog",
									template: new sap.ui.core.Item({
										key: "{KUNNR}",
										text: "{NAME1} - {KUNNR} - {STREET}"
									})
								},
								selectionChange: function (evt) { },
								width: "48%"
							}),
							new sap.m.Label({
								text: "",
								width: "4%"
							}),
							new sap.m.ObjectStatus({
								text: objeto.DESC_ESTADO,
								state: "Success"
							}),
							new sap.m.Label({
								text: "",
								width: "100%"
							}),
							new sap.m.Label({
								text: "Observaciones:",
								width: "75%"
							}),
							new sap.m.CheckBox({
								id: "idCheckBox2",
								valueState: "Warning",
								selected: false,
								text: "Regularización",
								select: function (evt) { }
							}),
							new sap.m.TextArea("idObservaciones", {
								value: objeto.COMENTARIO,
								rows: 4,
								maxLength: 250,
								width: "100%",
								placeholder: "Ingrese alguna observación (250) ..."
							})
						],
						beginButton: new sap.m.Button("btnOIGuardar", {
							icon: "sap-icon://save",
							text: "Guardar",
							visible: true,
							press: function () {
								sap.ui.getCore().byId("btnOIGuardar").setEnabled(false);
								var canContinue = true;
								var fechas = [
									// sap.ui.getCore().byId("idFechaRegistro"),
									sap.ui.getCore().byId("idFechaDespacho")
								];
								var fechas2 = [
									// sap.ui.getCore().byId("idFechaRegistro"),
									sap.ui.getCore().byId("idFechaDespacho")
								];
								var selects = [
									sap.ui.getCore().byId("idOIComboBoxVehiculo"),
									// sap.ui.getCore().byId("idOIComboBoxConductor"),
									sap.ui.getCore().byId("idOIComboBoxTransportista")
								];
								var seleccionado = sap.ui.getCore().byId("idCheckBox").getSelected();
								if (seleccionado) {
									selects.push(sap.ui.getCore().byId("idOIComboBoxConductor"));
								} else {
									fechas.push(sap.ui.getCore().byId("idLicenciaM"));
									fechas.push(sap.ui.getCore().byId("idNombreConductorM"));
								}
								// if(this.idEscenarioSAP !== "8"){
								// 	selects.push(sap.ui.getCore().byId("idOIComboBoxCarreta"));
								// }
								if (this.idEscenarioSAP !== "3" && this.idEscenarioSAP !== "4" && this.idSeccionSAP !== "5") {
									if (this.idEscenarioSAP === "8" && this.idSeccionSAP === "2") { } else {
										selects.push(sap.ui.getCore().byId("idOIComboBoxCliente"));
									}
								}
								jQuery.each(fechas, function (i, fecha) {
									if (!fecha.getValue()) {
										fecha.setValueState("Error");
										canContinue = false;
									} else {
										fecha.setValueState("None");
									}
								});
								jQuery.each(fechas2, function (i, fecha) {
									var fechaValor = fecha.getValue();
									console.log(fechaValor);
									var RegExpression = /[0-9]|\./;
									if (!RegExpression.test(fechaValor)) {
										fecha.setValueState("Error");
										canContinue = false;
									} else {
										if (fechaValor.length === 8) {
											fecha.setValueState("None");
										} else {
											fecha.setValueState("Error");
											canContinue = false;
										}
									}
								});
								jQuery.each(selects, function (i, select) {
									if (!select.getSelectedItem()) {
										select.setValueState("Error");
										canContinue = false;
									} else {
										select.setValueState("None");
									}
								});
								if (canContinue) {
									var mensaje = "";
									var visibleCombo = sap.ui.getCore().byId("idOIComboBoxCliente").getVisible();
									if (visibleCombo) {
										var clienteRuc = sap.ui.getCore().byId("idOIComboBoxCliente").getSelectedItem().getBindingContext().getObject().STCD1;
										if (clienteRuc === "" || clienteRuc === undefined || clienteRuc === null) {
											canContinue = false;
											mensaje = "Error: El cliente seleccionado no cuenta ni con RUC ni con DNI, registre en el maestro.";
										}
									}
									var transportistaRuc = sap.ui.getCore().byId("idOIComboBoxTransportista").getSelectedItem().getBindingContext().getObject().STCD1;
									if (transportistaRuc === "" || transportistaRuc === undefined || transportistaRuc === null) {
										canContinue = false;
										mensaje = "Error: El transportista seleccionado no cuenta ni con RUC ni con DNI, registre en el maestro.";
									}
									if (canContinue) {
										oDialogInsOrdenIngreso.setBusy(true);
										var ITAB = [];
										var llaveOrdenIngreso = {};
										llaveOrdenIngreso.ID = objeto.ID;
										llaveOrdenIngreso.PROCESO = objeto.PROCESO;
										var visibleCliente = sap.ui.getCore().byId("idOIComboBoxCliente").getVisible();
										if (visibleCliente) {
											llaveOrdenIngreso.KUNNR = sap.ui.getCore().byId("idOIComboBoxCliente").getSelectedItem().getKey();
										} else {
											llaveOrdenIngreso.KUNNR = "";
										}
										llaveOrdenIngreso.FEC_DESPACHO = sap.ui.getCore().byId("idFechaDespacho").getValue();
										llaveOrdenIngreso.FEC_REGISTRO = sap.ui.getCore().byId("idFechaRegistro").getValue();
										if (seleccionado) {
											llaveOrdenIngreso.CONDUCTOR = sap.ui.getCore().byId("idOIComboBoxConductor").getSelectedItem().getKey();
											llaveOrdenIngreso.LICENCIA_M = "";
											llaveOrdenIngreso.NOMBRE_C_M = "";
										} else {
											llaveOrdenIngreso.CONDUCTOR = "";
											llaveOrdenIngreso.LICENCIA_M = sap.ui.getCore().byId("idLicenciaM").getValue();
											llaveOrdenIngreso.NOMBRE_C_M = sap.ui.getCore().byId("idNombreConductorM").getValue();
										}
										llaveOrdenIngreso.TRANSPORTISTA = sap.ui.getCore().byId("idOIComboBoxTransportista").getSelectedItem().getKey();
										llaveOrdenIngreso.VEHICULO = sap.ui.getCore().byId("idOIComboBoxVehiculo").getSelectedItem().getKey();
										//llaveOrdenIngreso.CARRETA = sap.ui.getCore().byId("idOIComboBoxCarreta").getSelectedItem().getKey();
										var item = sap.ui.getCore().byId("idOIComboBoxCarreta").getSelectedItem();
										if (item !== null && item !== undefined && item !== "") {
											llaveOrdenIngreso.CARRETA = item.getKey();
										} else {
											llaveOrdenIngreso.CARRETA = "";
										}
										llaveOrdenIngreso.TIPO = objeto.TIPO;
										llaveOrdenIngreso.ESTADO = objeto.ESTADO;
										llaveOrdenIngreso.COMENTARIO = sap.ui.getCore().byId("idObservaciones").getValue();
										llaveOrdenIngreso.ERNAM = objeto.ERNAM;
										llaveOrdenIngreso.ERDAT = objeto.ERDAT;
										llaveOrdenIngreso.ERZET = objeto.ERZET;
										llaveOrdenIngreso.AENAM = objeto.AENAM;
										llaveOrdenIngreso.AEDAT = objeto.AEDAT;
										llaveOrdenIngreso.AEZET = objeto.AEZET;
										if (this.idSeccionSAP !== "5") {
											var seleccionado = sap.ui.getCore().byId("idCheckBox2").getSelected();
											if (seleccionado) {
												llaveOrdenIngreso.IND_REG = "X";
											} else {
												llaveOrdenIngreso.IND_REG = "";
											}
										} else {
											llaveOrdenIngreso.IND_REG = "";
										}
										ITAB.push(llaveOrdenIngreso);
										console.log(ITAB);
										ITAB = JSON.stringify(ITAB);
										var texto = "/DEV/sap/bc/zsd_sist_desp/ORDINMO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" +
											null + "/" + null +
											"/" + null + "/" + null;
										$.ajax(texto, {
											type: 'GET',
											async: false,
											beforeSend: function (xhr) {
												xhr.setRequestHeader("X-CSRF-Token", "Fetch");
											},
											complete: function (xhr) {
												var token = xhr.getResponseHeader("X-CSRF-Token");
												$.ajax(texto, {
													type: 'POST',
													data: ITAB,
													beforeSend: function (xhr) {
														xhr.setRequestHeader('X-CSRF-Token', token);

													},
													success: function (response) {
														try {
															var llave = {};
															var vector = [];
															for (var r = 0; r < response.ITAB.length; r++) {
																llave = {};
																if (response.ITAB[r].MSGTYP === "S") {
																	llave.type = "Success";
																	llave.title = "Mensaje de éxito";
																} else if (response.ITAB[r].MSGTYP === "W") {
																	llave.type = "Warning";
																	llave.title = "Mensaje de alerta";
																} else {
																	llave.type = "Error";
																	llave.title = "Mensaje de error";
																}
																llave.id = response.ITAB[r].ID;
																llave.subtitle = response.ITAB[r].MSG;
																vector.push(llave);
															}
															model.setProperty("/ERRORES2", vector);
															sap.ui.core.BusyIndicator.hide();
															this.handleMessageViewPress();

														} catch (err) {
															console.log(err);
															var dialog2 = new sap.m.Dialog({
																title: 'Éxito',
																type: 'Message',
																state: 'Success',
																content: new sap.m.Text({
																	text: "Se realizó la actualización de la Orden de Ingreso (" + llaveOrdenIngreso.ID + ") con éxito."
																}),
																beginButton: new sap.m.Button({
																	text: 'Aceptar',
																	press: function () {
																		this.getView().byId("idTableAtrapadoAgregar").getBinding("rows").refresh(true);
																		this.busqueda();
																		dialog2.close();
																	}.bind(this)
																}),
																afterClose: function () {
																	dialog2.destroy();
																}
															});
															dialog2.open();
														}
														sap.ui.getCore().byId("btnOIGuardar").setEnabled(true);
														oDialogInsOrdenIngreso.setBusy(false);
														oDialogInsOrdenIngreso.close();
													}.bind(this),
													error: function (response) {
														console.log(response);
														sap.ui.getCore().byId("btnOIGuardar").setEnabled(true);
														this.generarMensajeError2(response);
														oDialogInsOrdenIngreso.setBusy(false);
													}.bind(this)
												});
											}.bind(this),
											success: function (response) {
												console.log(response);
											},
											error: function (response) {
												sap.ui.getCore().byId("btnOIGuardar").setEnabled(true);
												oDialogInsOrdenIngreso.setBusy(false);
												console.log(response);
											}.bind(this)
										});


										//	oDialogInsOrdenIngreso.close();
									} else {
										sap.ui.getCore().byId("btnOIGuardar").setEnabled(true);
										var dialog = new sap.m.Dialog({
											title: "Error",
											type: "Message",
											state: "Error",
											content: new sap.m.Text({
												text: mensaje
											}),
											beginButton: new sap.m.Button({
												text: "Aceptar",
												type: "Emphasized",
												press: function () {
													dialog.close();
													dialog.destroy();

												}
											}),
											afterClose: function () {
												dialog.destroy();
											}
										});

										dialog.open();
										oDialogInsOrdenIngreso.setBusy(false);
									}
								} else {
									sap.ui.getCore().byId("btnOIGuardar").setEnabled(true);
									var dialog = new sap.m.Dialog({
										title: "Alerta",
										type: "Message",
										state: "Warning",
										content: new sap.m.Text({
											text: "Se requiere seleccionar todos los campos."

										}),
										beginButton: new sap.m.Button({
											text: "Aceptar",
											type: "Emphasized",
											press: function () {
												dialog.close();
												dialog.destroy();

											}
										}),
										afterClose: function () {
											dialog.destroy();
										}
									});

									dialog.open();
									oDialogInsOrdenIngreso.setBusy(false);
								}
							}.bind(this)
						}),
						endButton: new sap.m.Button({
							icon: "sap-icon://cancel",
							text: "Regresar",
							press: function () {
								oDialogInsOrdenIngreso.close();
							}
						}),
						afterClose: function () {
							oDialogInsOrdenIngreso.destroy();
						},
						afterOpen: function () {
							oDialogInsOrdenIngreso.setBusy(true);
							var selects = [
								sap.ui.getCore().byId("idOIComboBoxCliente"),
								sap.ui.getCore().byId("idOIComboBoxConductor"),
								sap.ui.getCore().byId("idOIComboBoxTransportista")
								// sap.ui.getCore().byId("idOIComboBoxCarreta"),
							];
							var firstItem;
							jQuery.each(selects, function (i, select) {
								select.getBinding("items").refresh(true);
								firstItem = select.getItems()[0];
								select.setSelectedItem(firstItem, true);
							});
							//	sap.ui.getCore().byId("idOIComboBoxCliente").getBinding("items").refresh(true);
							console.log("afterOpen");
							console.log(objeto);
							console.log(objeto.KUNNR);
							//	sap.ui.getCore().byId("idOIComboBoxCliente").setSelectedKey(objeto.KUNNR);

							sap.ui.getCore().byId("idOIComboBoxTransportista").getBinding("items").refresh(true);
							sap.ui.getCore().byId("idOIComboBoxTransportista").setSelectedKey(objeto.TRANSPORTISTA);
							if (objeto.COND_MANUAL !== "X") {
								sap.ui.getCore().byId("idCheckBox").setSelected(true);
								sap.ui.getCore().byId("idCheckBox").setText("Habilitado");
								sap.ui.getCore().byId("idLabelConductor").setText("Conductor:");
								sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(true);
								sap.ui.getCore().byId("idLicenciaM").setVisible(false);
								sap.ui.getCore().byId("idEspacio").setVisible(false);
								sap.ui.getCore().byId("idNombreConductorM").setVisible(false);
								sap.ui.getCore().byId("idEspacio2").setWidth("7%");
								sap.ui.getCore().byId("idOIComboBoxConductor").getBinding("items").refresh(true);
								sap.ui.getCore().byId("idOIComboBoxConductor").setSelectedKey(objeto.CONDUCTOR);

							} else {
								sap.ui.getCore().byId("idCheckBox").setSelected(false);
								sap.ui.getCore().byId("idCheckBox").setText("Deshabilitado");
								sap.ui.getCore().byId("idLabelConductor").setText("Licencia - Nombre del conductor:");
								sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(false);
								sap.ui.getCore().byId("idEspacio2").setWidth("4%");
								sap.ui.getCore().byId("idLicenciaM").setVisible(true);
								sap.ui.getCore().byId("idEspacio").setVisible(true);
								sap.ui.getCore().byId("idNombreConductorM").setVisible(true);
								sap.ui.getCore().byId("idLicenciaM").setValue(objeto.CONDUCTOR);
								sap.ui.getCore().byId("idNombreConductorM").setValue(objeto.NAME_CONDUC);

							}
							if (objeto.IND_REG !== "X") {
								sap.ui.getCore().byId("idCheckBox2").setSelected(false);
							} else {
								sap.ui.getCore().byId("idCheckBox2").setSelected(true);
							}
							this.vehiculoselectionChange(objeto.VEHICULO);
							this.carretaselectionChange2(objeto.CARRETA);
							if (this.idEscenarioSAP === "3" || this.idEscenarioSAP === "4") {
								sap.ui.getCore().byId("idLabelCliente").setVisible(false);
								sap.ui.getCore().byId("idOIComboBoxCliente").setVisible(false);
							} else if (this.idSeccionSAP === "5") {
								sap.ui.getCore().byId("idCheckBox2").setVisible(false);
								sap.ui.getCore().byId("idLabelCliente").setVisible(false);
								sap.ui.getCore().byId("idOIComboBoxCliente").setVisible(false);
							} else if (this.idEscenarioSAP === "8" && this.idSeccionSAP === "2") {
								sap.ui.getCore().byId("idLabelCliente").setVisible(false);
								sap.ui.getCore().byId("idOIComboBoxCliente").setVisible(false);
							} else {
								sap.ui.getCore().byId("idOIComboBoxCliente").getBinding("items").refresh(true);
								sap.ui.getCore().byId("idOIComboBoxCliente").setSelectedKey(objeto.KUNNR);
							}
							oDialogInsOrdenIngreso.setBusy(false);
						}.bind(this)
					});
					oDialogInsOrdenIngreso.open();
				} else {
					var dialog = new sap.m.Dialog({
						title: "Mensaje de alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "La orden de ingreso está siendo tratada por el APK, ¿desea continuar?"

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							icon: "sap-icon://accept",
							press: function () {
								dialog.close();
								var fechaDespacho = objeto.FEC_DESPACHO;
								fechaDespacho = fechaDespacho.split("-");
								var anoIngreso = fechaDespacho[0];
								var mesIngreso = fechaDespacho[1];
								var diaIngreso = fechaDespacho[2];

								var fechaDesPicker = new Date();
								mesIngreso = parseInt(mesIngreso.toString()) - 1;
								fechaDesPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));

								var fechaRegistro = objeto.FEC_REGISTRO;
								fechaRegistro = fechaRegistro.split("-");
								var anoIngreso = fechaRegistro[0];
								var mesIngreso = fechaRegistro[1];
								var diaIngreso = fechaRegistro[2];

								var fechaRegPicker = new Date();
								mesIngreso = parseInt(mesIngreso.toString()) - 1;
								fechaRegPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));

								var model = this.getView().getModel();
								sap.ui.getCore().setModel(model);
								var oDialogInsOrdenIngreso = new sap.m.Dialog("idDialogInsOrdenIngreso", {
									title: "Editar Orden de Ingreso",
									icon: "sap-icon://write-new",
									contentWidth: "800px",
									type: "Message",
									content: [
										new sap.m.Label({
											text: "Transportista:",
											width: "48%"
										}),
										new sap.m.Label({
											text: "",
											width: "4%"
										}),
										new sap.m.Label({
											text: "Vehículo:",
											width: "48%"
										}),
										new sap.m.ComboBox({
											id: "idOIComboBoxTransportista",
											placeholder: "Seleccione transportista", // string
											valueStateText: "Se requiere seleccionar un transportista válido.",
											items: {
												path: "/TransportistaDialog",
												template: new sap.ui.core.Item({
													key: "{LIFNR}",
													text: "{NAME1} - {STCD1}"
												})
											},
											selectionChange: function (evt) {
												this.vehiculoselectionChange();
												this.carretaselectionChange2();
											}.bind(this),
											width: "48%"
										}),

										new sap.m.Label({
											text: "",
											width: "4%"
										}),
										new sap.m.ComboBox({
											id: "idOIComboBoxVehiculo",
											valueStateText: "Se requiere seleccionar un vehículo válido.",
											placeholder: "Seleccione vehículo ...", // string
											items: {
												path: "/vehiculoDialog",
												template: new sap.ui.core.Item({
													key: "{PLACA}",
													text: "{PLACA}"
												})
											},
											change: function (evt) {

											},
											width: "48%"
										}),

										new sap.m.Label({
											text: "",
											width: "100%"
										}),
										new sap.m.Label({
											id: "idLabelConductor",
											text: "Conductor:",
											width: "31%"
										}),
										new sap.m.CheckBox({
											id: "idCheckBox",
											valueState: "Warning",
											selected: true,
											text: "Habilitado",
											select: function (evt) {
												var seleccionado = evt.getSource().getSelected();
												if (seleccionado) {
													sap.ui.getCore().byId("idLabelConductor").setText("Conductor:");
													sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(true);
													sap.ui.getCore().byId("idLicenciaM").setVisible(false);
													sap.ui.getCore().byId("idEspacio").setVisible(false);
													sap.ui.getCore().byId("idNombreConductorM").setVisible(false);
													sap.ui.getCore().byId("idEspacio2").setWidth("7%");
													evt.getSource().setText("Habilitado");
												} else {
													sap.ui.getCore().byId("idLabelConductor").setText("Licencia - Nombre del conductor:");
													sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(false);
													sap.ui.getCore().byId("idEspacio2").setWidth("4%");
													sap.ui.getCore().byId("idLicenciaM").setVisible(true);
													sap.ui.getCore().byId("idEspacio").setVisible(true);
													sap.ui.getCore().byId("idNombreConductorM").setVisible(true);
													evt.getSource().setText("Deshabilitado");
												}
											}
										}),
										// ]}),
										new sap.m.Label({
											id: "idEspacio2",
											text: "",
											width: "7%"
										}),
										new sap.m.Label({
											text: "Carreta:",
											width: "46%"
										}),
										new sap.m.Input({
											visible: false,
											id: "idLicenciaM",
											maxLength: 20,
											width: "23%",
											placeholder: "Licencia de conducir (20) ..."
										}),
										new sap.m.Label({
											visible: false,
											id: "idEspacio",
											text: "",
											width: "2%"
										}),
										new sap.m.Input({
											visible: false,
											id: "idNombreConductorM",
											maxLength: 60,
											width: "23%",
											placeholder: "Nombre de conductor (60) ..."
										}),
										new sap.m.ComboBox({
											id: "idOIComboBoxConductor",
											valueStateText: "Se requiere seleccionar un conductor válido.",
											placeholder: "Seleccione conductor ...", // string
											items: {
												path: "/ConductoresDialog",
												template: new sap.ui.core.Item({
													key: "{LIFNR}",
													text: "{NAME1} - {LIFNR}"
												})
											},
											selectionChange: function (evt) { },
											width: "48%"
										}),
										new sap.m.Label({
											text: "",
											width: "4%"
										}),
										new sap.m.ComboBox({
											id: "idOIComboBoxCarreta",
											valueStateText: "Se requiere seleccionar una carreta válida.",
											placeholder: "Seleccione carreta ...", // string
											items: {
												path: "/CarretaDialog",
												template: new sap.ui.core.Item({
													key: "{PLACA}",
													text: "{PLACA}"
												})
											},
											selectionChange: function (evt) { },
											width: "48%"
										}),
										new sap.m.Label({
											text: "",
											width: "100%"
										}),
										new sap.m.Label({
											text: "Fecha de Registro:",
											width: "48%"
										}),
										new sap.m.Label({
											text: "",
											width: "4%"
										}),
										new sap.m.Label({
											text: "Fecha de Despacho:",
											width: "48%"
										}),
										new sap.m.DatePicker("idFechaRegistro", {
											valueStateText: "El campo fecha de registro no debe estar vacío.",
											valueFormat: "yyyyMMdd",
											displayFormat: "dd/MM/yyyy",
											dateValue: fechaRegPicker,
											enabled: false,
											required: true,
											width: "48%"
										}),
										new sap.m.Label({
											text: "",
											width: "4%"
										}),
										new sap.m.DatePicker("idFechaDespacho", {
											valueStateText: "El campo fecha de despacho no debe estar vacío.",
											valueFormat: "yyyyMMdd",
											displayFormat: "dd/MM/yyyy",
											dateValue: fechaDesPicker,

											required: true,
											width: "48%"
										}),
										new sap.m.Label({
											text: "",
											width: "100%"
										}),
										new sap.m.Label({
											text: "Cliente",
											id: "idLabelCliente",
											width: "48%"
										}),
										new sap.m.Label({
											text: "",
											width: "4%"
										}),
										new sap.m.Label({
											text: "Estado:",
											width: "48%"
										}),
										new sap.m.ComboBox({
											id: "idOIComboBoxCliente",
											valueStateText: "Se requiere seleccionar un cliente válido.",
											placeholder: "Seleccione cliente ...", // string
											items: {
												path: "/ClienteDialog",
												template: new sap.ui.core.Item({
													key: "{KUNNR}",
													text: "{NAME1} - {KUNNR} - {STREET}"
												})
											},
											selectionChange: function (evt) { },
											width: "48%"
										}),
										new sap.m.Label({
											text: "",
											width: "4%"
										}),
										new sap.m.ObjectStatus({
											text: objeto.DESC_ESTADO,
											state: "Success"
										}),
										new sap.m.Label({
											text: "",
											width: "100%"
										}),
										new sap.m.Label({
											text: "Observaciones:",
											width: "75%"
										}),
										new sap.m.CheckBox({
											id: "idCheckBox2",
											valueState: "Warning",
											selected: false,
											text: "Regularización",
											select: function (evt) { }
										}),

										new sap.m.TextArea("idObservaciones", {
											value: objeto.COMENTARIO,
											rows: 4,
											maxLength: 250,
											width: "100%",
											placeholder: "Ingrese alguna observación (250) ..."
										})
									],
									beginButton: new sap.m.Button("btnOIGuardar", {
										icon: "sap-icon://save",
										text: "Guardar",
										visible: true,
										press: function () {
											sap.ui.getCore().byId("btnOIGuardar").setEnabled(false);
											var canContinue = true;
											var fechas = [
												sap.ui.getCore().byId("idFechaDespacho")
											];
											var selects = [
												sap.ui.getCore().byId("idOIComboBoxVehiculo"),
												// sap.ui.getCore().byId("idOIComboBoxConductor"),
												sap.ui.getCore().byId("idOIComboBoxTransportista")
											];
											var fechas2 = [
												sap.ui.getCore().byId("idFechaDespacho")
											];
											var seleccionado = sap.ui.getCore().byId("idCheckBox").getSelected();
											if (seleccionado) {
												selects.push(sap.ui.getCore().byId("idOIComboBoxConductor"));
											} else {
												fechas.push(sap.ui.getCore().byId("idLicenciaM"));
												fechas.push(sap.ui.getCore().byId("idNombreConductorM"));
											}
											// if(this.idEscenarioSAP !== "8"){
											// 	selects.push(sap.ui.getCore().byId("idOIComboBoxCarreta"));
											// }
											if (this.idEscenarioSAP !== "3" && this.idEscenarioSAP !== "4" && this.idSeccionSAP !== "5") {
												if (this.idEscenarioSAP === "8" && this.idSeccionSAP === "2") { } else {
													selects.push(sap.ui.getCore().byId("idOIComboBoxCliente"));
												}
											}
											jQuery.each(fechas, function (i, fecha) {
												if (!fecha.getValue()) {
													fecha.setValueState("Error");
													canContinue = false;
												} else {
													fecha.setValueState("None");
												}
											});
											jQuery.each(fechas2, function (i, fecha) {
												var fechaValor = fecha.getValue();
												var RegExpression = /[0-9]|\./;
												if (!RegExpression.test(fechaValor)) {
													fecha.setValueState("Error");
													canContinue = false;
												} else {
													if (fechaValor.length === 8) {
														fecha.setValueState("None");
													} else {
														fecha.setValueState("Error");
														canContinue = false;
													}
												}
											});
											jQuery.each(selects, function (i, select) {
												if (!select.getSelectedItem()) {
													select.setValueState("Error");
													canContinue = false;
												} else {
													select.setValueState("None");
												}
											});
											if (canContinue) {
												this.getView().setBusy(true);
												var ITAB = [];
												var llaveOrdenIngreso = {};
												llaveOrdenIngreso.ID = objeto.ID;
												llaveOrdenIngreso.PROCESO = objeto.PROCESO;
												//	llaveOrdenIngreso.KUNNR = sap.ui.getCore().byId("idOIComboBoxCliente").getSelectedItem().getKey();
												var visibleCliente = sap.ui.getCore().byId("idOIComboBoxCliente").getVisible();
												if (visibleCliente) {
													llaveOrdenIngreso.KUNNR = sap.ui.getCore().byId("idOIComboBoxCliente").getSelectedItem().getKey();
												} else {
													llaveOrdenIngreso.KUNNR = "";
												}
												llaveOrdenIngreso.FEC_DESPACHO = sap.ui.getCore().byId("idFechaDespacho").getValue();
												llaveOrdenIngreso.FEC_REGISTRO = sap.ui.getCore().byId("idFechaRegistro").getValue();
												if (seleccionado) {
													llaveOrdenIngreso.CONDUCTOR = sap.ui.getCore().byId("idOIComboBoxConductor").getSelectedItem().getKey();
													llaveOrdenIngreso.LICENCIA_M = "";
													llaveOrdenIngreso.NOMBRE_C_M = "";
												} else {
													llaveOrdenIngreso.CONDUCTOR = "";
													llaveOrdenIngreso.LICENCIA_M = sap.ui.getCore().byId("idLicenciaM").getValue();
													llaveOrdenIngreso.NOMBRE_C_M = sap.ui.getCore().byId("idNombreConductorM").getValue();
												}
												llaveOrdenIngreso.TRANSPORTISTA = sap.ui.getCore().byId("idOIComboBoxTransportista").getSelectedItem().getKey();
												llaveOrdenIngreso.VEHICULO = sap.ui.getCore().byId("idOIComboBoxVehiculo").getSelectedItem().getKey();
												//llaveOrdenIngreso.CARRETA = sap.ui.getCore().byId("idOIComboBoxCarreta").getSelectedItem().getKey();
												var item = sap.ui.getCore().byId("idOIComboBoxCarreta").getSelectedItem();
												if (item !== null && item !== undefined && item !== "") {
													llaveOrdenIngreso.CARRETA = item.getKey();
												} else {
													llaveOrdenIngreso.CARRETA = "";
												}
												llaveOrdenIngreso.TIPO = objeto.TIPO;
												llaveOrdenIngreso.ESTADO = objeto.ESTADO;
												llaveOrdenIngreso.COMENTARIO = sap.ui.getCore().byId("idObservaciones").getValue();
												llaveOrdenIngreso.ERNAM = objeto.ERNAM;
												llaveOrdenIngreso.ERDAT = objeto.ERDAT;
												llaveOrdenIngreso.ERZET = objeto.ERZET;
												llaveOrdenIngreso.AENAM = objeto.AENAM;
												llaveOrdenIngreso.AEDAT = objeto.AEDAT;
												llaveOrdenIngreso.AEZET = objeto.AEZET;
												var seleccionado = sap.ui.getCore().byId("idCheckBox2").getSelected();
												if (seleccionado) {
													llaveOrdenIngreso.IND_REG = "X";
												} else {
													llaveOrdenIngreso.IND_REG = "";
												}


												ITAB.push(llaveOrdenIngreso);
												console.log(ITAB);
												ITAB = JSON.stringify(ITAB);
												var texto = "/DEV/sap/bc/zsd_sist_desp/ORDINMO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null +
													"/" +
													null + "/" + null +
													"/" + null + "/" + null;
												$.ajax(texto, {
													type: 'GET',
													async: false,
													beforeSend: function (xhr) {
														xhr.setRequestHeader("X-CSRF-Token", "Fetch");
													},
													complete: function (xhr) {
														var token = xhr.getResponseHeader("X-CSRF-Token");
														$.ajax(texto, {
															type: 'POST',
															data: ITAB,
															beforeSend: function (xhr) {
																xhr.setRequestHeader('X-CSRF-Token', token);

															},
															success: function (response) {
																try {
																	var llave = {};
																	var vector = [];
																	for (var r = 0; r < response.ITAB.length; r++) {
																		llave = {};
																		if (response.ITAB[r].MSGTYP === "S") {
																			llave.type = "Success";
																			llave.title = "Mensaje de éxito";
																		} else if (response.ITAB[r].MSGTYP === "W") {
																			llave.type = "Warning";
																			llave.title = "Mensaje de alerta";
																		} else {
																			llave.type = "Error";
																			llave.title = "Mensaje de error";
																		}
																		llave.id = response.ITAB[r].ID;
																		llave.subtitle = response.ITAB[r].MSG;
																		vector.push(llave);
																	}
																	model.setProperty("/ERRORES2", vector);
																	sap.ui.core.BusyIndicator.hide();
																	this.handleMessageViewPress();

																} catch (err) {
																	console.log(err);
																	var dialog2 = new sap.m.Dialog({
																		title: 'Éxito',
																		type: 'Message',
																		state: 'Success',
																		content: new sap.m.Text({
																			text: "Se realizó la actualización de la Orden de Ingreso (" + llaveOrdenIngreso.ID +
																				") con éxito."
																		}),
																		beginButton: new sap.m.Button({
																			text: 'Aceptar',
																			press: function () {
																				this.getView().byId("idTableAtrapadoAgregar").getBinding("rows").refresh(true);
																				this.busqueda();
																				dialog2.close();
																			}.bind(this)
																		}),
																		afterClose: function () {
																			dialog2.destroy();
																		}
																	});
																	dialog2.open();
																}
																this.getView().setBusy(false);
																oDialogInsOrdenIngreso.close();
															}.bind(this),
															error: function (response) {
																console.log(response);
																this.generarMensajeError2(response);
																this.getView().setBusy(false);
															}.bind(this)
														});
													}.bind(this),
													success: function (response) {
														console.log(response);
													},
													error: function (response) {
														console.log(response);
													}.bind(this)
												});
												sap.ui.getCore().byId("btnOIGuardar").setEnabled(true);

												//	oDialogInsOrdenIngreso.close();
											} else {
												sap.ui.getCore().byId("btnOIGuardar").setEnabled(true);
												var dialog = new sap.m.Dialog({
													title: "Alerta",
													type: "Message",
													state: "Warning",
													content: new sap.m.Text({
														text: "Se requiere seleccionar todos los campos."

													}),
													beginButton: new sap.m.Button({
														text: "Aceptar",
														type: "Emphasized",
														press: function () {
															dialog.close();
															dialog.destroy();

														}
													}),
													afterClose: function () {
														dialog.destroy();
													}
												});

												dialog.open();
												this.getView().setBusy(false);
											}
										}.bind(this)
									}),
									endButton: new sap.m.Button({
										icon: "sap-icon://cancel",
										text: "Regresar",
										press: function () {
											oDialogInsOrdenIngreso.close();
										}
									}),
									afterClose: function () {
										oDialogInsOrdenIngreso.destroy();
									},
									afterOpen: function () {
										var selects = [
											sap.ui.getCore().byId("idOIComboBoxCliente"),
											sap.ui.getCore().byId("idOIComboBoxConductor"),
											sap.ui.getCore().byId("idOIComboBoxTransportista")
											// sap.ui.getCore().byId("idOIComboBoxCarreta"),
										];
										var firstItem;
										jQuery.each(selects, function (i, select) {
											select.getBinding("items").refresh(true);
											firstItem = select.getItems()[0];
											select.setSelectedItem(firstItem, true);
										});
										//	sap.ui.getCore().byId("idOIComboBoxCliente").getBinding("items").refresh(true);
										console.log("afterOpen");
										console.log(objeto);
										console.log(objeto.KUNNR);
										//	sap.ui.getCore().byId("idOIComboBoxCliente").setSelectedKey(objeto.KUNNR);

										sap.ui.getCore().byId("idOIComboBoxTransportista").getBinding("items").refresh(true);
										sap.ui.getCore().byId("idOIComboBoxTransportista").setSelectedKey(objeto.TRANSPORTISTA);
										if (objeto.COND_MANUAL !== "X") {
											sap.ui.getCore().byId("idCheckBox").setSelected(true);
											sap.ui.getCore().byId("idCheckBox").setText("Habilitado");
											sap.ui.getCore().byId("idLabelConductor").setText("Conductor:");
											sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(true);
											sap.ui.getCore().byId("idLicenciaM").setVisible(false);
											sap.ui.getCore().byId("idEspacio").setVisible(false);
											sap.ui.getCore().byId("idNombreConductorM").setVisible(false);
											sap.ui.getCore().byId("idEspacio2").setWidth("7%");
											sap.ui.getCore().byId("idOIComboBoxConductor").getBinding("items").refresh(true);
											sap.ui.getCore().byId("idOIComboBoxConductor").setSelectedKey(objeto.CONDUCTOR);

										} else {
											sap.ui.getCore().byId("idCheckBox").setSelected(false);
											sap.ui.getCore().byId("idCheckBox").setText("Deshabilitado");
											sap.ui.getCore().byId("idLabelConductor").setText("Licencia - Nombre del conductor:");
											sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(false);
											sap.ui.getCore().byId("idEspacio2").setWidth("4%");
											sap.ui.getCore().byId("idLicenciaM").setVisible(true);
											sap.ui.getCore().byId("idEspacio").setVisible(true);
											sap.ui.getCore().byId("idNombreConductorM").setVisible(true);
											sap.ui.getCore().byId("idLicenciaM").setValue(objeto.CONDUCTOR);
											sap.ui.getCore().byId("idNombreConductorM").setValue(objeto.NAME_CONDUC);

										}
										if (objeto.IND_REG !== "X") {
											sap.ui.getCore().byId("idCheckBox2").setSelected(false);
										} else {
											sap.ui.getCore().byId("idCheckBox2").setSelected(true);
										}
										this.vehiculoselectionChange(objeto.VEHICULO);
										this.carretaselectionChange2(objeto.CARRETA);
										if (this.idEscenarioSAP === "3" || this.idEscenarioSAP === "4") {
											sap.ui.getCore().byId("idLabelCliente").setVisible(false);
											sap.ui.getCore().byId("idOIComboBoxCliente").setVisible(false);
										} else if (this.idSeccionSAP === "5") {
											sap.ui.getCore().byId("idLabelCliente").setVisible(false);
											sap.ui.getCore().byId("idOIComboBoxCliente").setVisible(false);
										} else if (this.idEscenarioSAP === "8" && this.idSeccionSAP === "2") {
											sap.ui.getCore().byId("idLabelCliente").setVisible(false);
											sap.ui.getCore().byId("idOIComboBoxCliente").setVisible(false);
										} else {
											sap.ui.getCore().byId("idOIComboBoxCliente").getBinding("items").refresh(true);
											sap.ui.getCore().byId("idOIComboBoxCliente").setSelectedKey(objeto.KUNNR);
										}
									}.bind(this)
								});
								oDialogInsOrdenIngreso.open();

							}.bind(this)
						}),
						endButton: new sap.m.Button({
							text: "Cerrar",
							icon: "sap-icon://decline",
							press: function () {
								dialog.close();
							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});
					dialog.open();
				}
			},
			btnMostrarOI: function (evt) {

				var objeto = evt.getSource().getBindingContext().getObject();
				var fechaDespacho = objeto.FEC_DESPACHO;
				fechaDespacho = fechaDespacho.split("-");
				var anoIngreso = fechaDespacho[0];
				var mesIngreso = fechaDespacho[1];
				var diaIngreso = fechaDespacho[2];

				var fechaDesPicker = new Date();
				mesIngreso = parseInt(mesIngreso.toString()) - 1;
				fechaDesPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));

				var fechaRegistro = objeto.FEC_REGISTRO;
				fechaRegistro = fechaRegistro.split("-");
				var anoIngreso = fechaRegistro[0];
				var mesIngreso = fechaRegistro[1];
				var diaIngreso = fechaRegistro[2];

				var fechaRegPicker = new Date();
				mesIngreso = parseInt(mesIngreso.toString()) - 1;
				fechaRegPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));

				var model = this.getView().getModel();
				sap.ui.getCore().setModel(model);
				var oDialogInsOrdenIngreso = new sap.m.Dialog("idDialogInsOrdenIngreso", {
					title: "Resumen Orden de Ingreso",
					icon: "sap-icon://write-new",
					contentWidth: "800px",
					type: "Message",
					content: [
						new sap.m.Label({
							text: "Transportista:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							text: "Vehículo:",
							width: "48%"
						}),
						new sap.m.ComboBox({
							id: "idOIComboBoxTransportista",
							placeholder: "Seleccione transportista", // string
							editable: false,
							valueStateText: "Se requiere seleccionar un transportista válido.",
							items: {
								path: "/TransportistaDialog",
								template: new sap.ui.core.Item({
									key: "{LIFNR}",
									text: "{NAME1} - {STCD1}"
								})
							},
							selectionChange: function (evt) {
								this.vehiculoselectionChange();
								this.carretaselectionChange2();
							}.bind(this),
							width: "48%"
						}),

						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.ComboBox({
							editable: false,
							id: "idOIComboBoxVehiculo",
							valueStateText: "Se requiere seleccionar un vehículo válido.",
							placeholder: "Seleccione vehículo ...", // string
							items: {
								path: "/vehiculoDialog",
								template: new sap.ui.core.Item({
									key: "{PLACA}",
									text: "{PLACA}"
								})
							},
							change: function (evt) {

							},
							width: "48%"
						}),

						new sap.m.Label({
							text: "",
							width: "100%"
						}),
						new sap.m.Label({
							id: "idLabelConductor",
							text: "Conductor:",
							width: "46%"
						}),
						new sap.m.CheckBox({
							id: "idCheckBox",
							valueState: "Warning",
							selected: true,
							visible: false,
							text: "Habilitado",
							select: function (evt) {
								var seleccionado = evt.getSource().getSelected();
								if (seleccionado) {
									sap.ui.getCore().byId("idLabelConductor").setText("Conductor:");
									sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(true);
									sap.ui.getCore().byId("idLicenciaM").setVisible(false);
									sap.ui.getCore().byId("idEspacio").setVisible(false);
									sap.ui.getCore().byId("idNombreConductorM").setVisible(false);
									sap.ui.getCore().byId("idEspacio2").setWidth("7%");
									evt.getSource().setText("Habilitado");
								} else {
									sap.ui.getCore().byId("idLabelConductor").setText("Licencia - Nombre del conductor:");
									sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(false);
									sap.ui.getCore().byId("idEspacio2").setWidth("4%");
									sap.ui.getCore().byId("idLicenciaM").setVisible(true);
									sap.ui.getCore().byId("idEspacio").setVisible(true);
									sap.ui.getCore().byId("idNombreConductorM").setVisible(true);
									evt.getSource().setText("Deshabilitado");
								}
							}
						}),
						// ]}),
						new sap.m.Label({
							id: "idEspacio2",
							text: "",
							width: "7%"
						}),
						new sap.m.Label({
							text: "Carreta:",
							width: "46%"
						}),
						new sap.m.Input({
							visible: false,
							editable: false,
							id: "idLicenciaM",
							maxLength: 20,
							width: "23%",
							placeholder: "Licencia de conducir (20) ..."
						}),
						new sap.m.Label({
							visible: false,
							id: "idEspacio",
							text: "",
							width: "2%"
						}),
						new sap.m.Input({
							visible: false,
							editable: false,
							id: "idNombreConductorM",
							maxLength: 60,
							width: "23%",
							placeholder: "Nombre de conductor (60) ..."
						}),
						new sap.m.ComboBox({
							id: "idOIComboBoxConductor",
							editable: false,
							valueStateText: "Se requiere seleccionar un conductor válido.",
							placeholder: "Seleccione conductor ...", // string
							items: {
								path: "/ConductoresDialog",
								template: new sap.ui.core.Item({
									key: "{LIFNR}",
									text: "{NAME1} - {LIFNR}"
								})
							},
							selectionChange: function (evt) { },
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.ComboBox({
							id: "idOIComboBoxCarreta",
							editable: false,
							valueStateText: "Se requiere seleccionar una carreta válida.",
							placeholder: "Seleccione carreta ...", // string
							items: {
								path: "/CarretaDialog",
								template: new sap.ui.core.Item({
									key: "{PLACA}",
									text: "{PLACA}"
								})
							},
							selectionChange: function (evt) { },
							width: "48%"
						}),

						new sap.m.Label({
							text: "",
							width: "100%"
						}),
						new sap.m.Label({
							text: "Fecha de Registro:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							text: "Fecha de Despacho:",
							width: "48%"
						}),
						new sap.m.DatePicker("idFechaRegistro", {
							valueStateText: "El campo fecha de registro no debe estar vacío.",
							valueFormat: "yyyyMMdd",
							displayFormat: "dd/MM/yyyy",
							dateValue: fechaRegPicker,
							editable: false,
							required: true,
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.DatePicker("idFechaDespacho", {
							valueStateText: "El campo fecha de despacho no debe estar vacío.",
							valueFormat: "yyyyMMdd",
							displayFormat: "dd/MM/yyyy",
							dateValue: fechaDesPicker,
							editable: false,
							required: true,
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "100%"
						}),
						new sap.m.Label({
							text: "Cliente",
							id: "idLabelCliente",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							text: "Estado:",
							width: "48%"
						}),
						new sap.m.ComboBox({
							id: "idOIComboBoxCliente",
							editable: false,
							valueStateText: "Se requiere seleccionar un cliente válido.",
							placeholder: "Seleccione cliente ...", // string
							items: {
								path: "/ClienteDialog",
								template: new sap.ui.core.Item({
									key: "{KUNNR}",
									text: "{NAME1} - {KUNNR} - {STREET}"
								})
							},
							selectionChange: function (evt) { },
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.ObjectStatus({
							text: objeto.DESC_ESTADO,
							state: "Success"
						}),
						new sap.m.Label({
							text: "",
							width: "100%"
						}),
						new sap.m.Label({
							text: "Observaciones:",
							width: "75%"
						}),
						new sap.m.CheckBox({
							id: "idCheckBox2",
							valueState: "Warning",
							editable: false,
							selected: false,
							text: "Regularización",
							select: function (evt) { }
						}),
						new sap.m.TextArea("idObservaciones", {
							value: objeto.COMENTARIO,
							rows: 4,
							maxLength: 250,
							width: "100%",
							editable: false,
							placeholder: "Ingrese alguna observación (250) ..."
						})
					],
					endButton: new sap.m.Button({
						icon: "sap-icon://cancel",
						text: "Regresar",
						press: function () {
							oDialogInsOrdenIngreso.close();
						}
					}),
					afterClose: function () {
						oDialogInsOrdenIngreso.destroy();
					},
					afterOpen: function () {
						var selects = [
							sap.ui.getCore().byId("idOIComboBoxCliente"),
							sap.ui.getCore().byId("idOIComboBoxConductor"),
							sap.ui.getCore().byId("idOIComboBoxTransportista")
							// sap.ui.getCore().byId("idOIComboBoxCarreta"),
						];
						var firstItem;
						jQuery.each(selects, function (i, select) {
							select.getBinding("items").refresh(true);
							firstItem = select.getItems()[0];
							select.setSelectedItem(firstItem, true);
						});
						sap.ui.getCore().byId("idOIComboBoxCliente").getBinding("items").refresh(true);
						console.log(objeto.KUNNR);
						sap.ui.getCore().byId("idOIComboBoxCliente").setSelectedKey(objeto.KUNNR);

						sap.ui.getCore().byId("idOIComboBoxTransportista").getBinding("items").refresh(true);
						sap.ui.getCore().byId("idOIComboBoxTransportista").setSelectedKey(objeto.TRANSPORTISTA);
						if (objeto.COND_MANUAL !== "X") {
							// sap.ui.getCore().byId("idCheckBox").setSelected(true);
							// sap.ui.getCore().byId("idCheckBox").setText("Habilitado");
							sap.ui.getCore().byId("idLabelConductor").setText("Conductor:");
							sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(true);
							sap.ui.getCore().byId("idLicenciaM").setVisible(false);
							sap.ui.getCore().byId("idEspacio").setVisible(false);
							sap.ui.getCore().byId("idNombreConductorM").setVisible(false);
							sap.ui.getCore().byId("idEspacio2").setWidth("7%");
							sap.ui.getCore().byId("idOIComboBoxConductor").getBinding("items").refresh(true);
							sap.ui.getCore().byId("idOIComboBoxConductor").setSelectedKey(objeto.CONDUCTOR);

						} else {
							// sap.ui.getCore().byId("idCheckBox").setSelected(false);
							// sap.ui.getCore().byId("idCheckBox").setText("Deshabilitado");
							sap.ui.getCore().byId("idLabelConductor").setText("Licencia - Nombre del conductor:");
							sap.ui.getCore().byId("idOIComboBoxConductor").setVisible(false);
							sap.ui.getCore().byId("idEspacio2").setWidth("4%");
							sap.ui.getCore().byId("idLicenciaM").setVisible(true);
							sap.ui.getCore().byId("idEspacio").setVisible(true);
							sap.ui.getCore().byId("idNombreConductorM").setVisible(true);
							sap.ui.getCore().byId("idLicenciaM").setValue(objeto.CONDUCTOR);
							sap.ui.getCore().byId("idNombreConductorM").setValue(objeto.NAME_CONDUC);

						}
						if (objeto.IND_REG !== "X") {
							sap.ui.getCore().byId("idCheckBox2").setSelected(false);
						} else {
							sap.ui.getCore().byId("idCheckBox2").setSelected(true);
						}
						this.vehiculoselectionChange(objeto.VEHICULO);
						this.carretaselectionChange2(objeto.CARRETA);
						if (this.idEscenarioSAP === "3" || this.idEscenarioSAP === "4") {
							sap.ui.getCore().byId("idLabelCliente").setVisible(false);
							sap.ui.getCore().byId("idOIComboBoxCliente").setVisible(false);
						} else if (this.idSeccionSAP === "5") {
							sap.ui.getCore().byId("idCheckBox2").setVisible(false);
							sap.ui.getCore().byId("idLabelCliente").setVisible(false);
							sap.ui.getCore().byId("idOIComboBoxCliente").setVisible(false);
						} else if (this.idEscenarioSAP === "8" && this.idSeccionSAP === "2") {
							sap.ui.getCore().byId("idLabelCliente").setVisible(false);
							sap.ui.getCore().byId("idOIComboBoxCliente").setVisible(false);
						}
					}.bind(this)
				});
				oDialogInsOrdenIngreso.open();
			},
			handleMessageViewPress: function (oEvent) {
				var oModel = this.getView().getModel();
				var oMessageTemplate = new sap.m.MessageItem({
					type: '{type}',
					title: '{title}',
					subtitle: '{id}-{subtitle}'
				});
				var oMessageView = new sap.m.MessageView({
					showDetailsPageHeader: false,
					items: {
						path: "/ERRORES2",
						template: oMessageTemplate
					}
				});
				oMessageView.setModel(oModel);
				var dialogError = new sap.m.Dialog({
					title: "Bandeja de mensajes",
					resizable: true,
					content: oMessageView,
					state: 'None',
					beginButton: new sap.m.Button({
						press: function () {

							//this.busqueda();

							if (oEvent === null || oEvent === undefined || oEvent === "") {
								this.busqueda();
							} else if (oEvent === "PESAJE") {
								if (this.tipoPesada === "INICIO") {
									this.pressGo("detailPesadaInicial");
								} else if (this.tipoPesada === "FINAL") {
									this.pressGo("detailPesadaFinal");
								} else {
									this.pressGo("detailPesadaReferencial");
								}

							} else if (oEvent === "PESAJE2") {
								this.busquedaPesadaIncial();
							} else if (oEvent === "LAVADO2") {
								this.busquedaLavado();
							} else if (oEvent === "LAVADO") {
								this.pressGo("detailLavado");
							} else if (oEvent === "ATRAPADO") {
								this.pressGo("detailAtrapado");
							} else if (oEvent === "JABA") {
								this.pressGo("detailJabas");
							} else if (oEvent === "PUERTO") {
								this.pressGo("detailPesadoPuerto");
							} else if (oEvent === "PUERTOE") {
								this.pressGo("detailPesadoPuerto");
							} else if (oEvent === "CIERREATRAPADO") {
								this.busquedaAtrapado();
							} else if (oEvent === "CIERREPESFINAL") {
								this.busquedaPesadaIncial();
							} else if (oEvent === "CIERREINSUMO") {
								this.busquedaAtrapado2();
							} else if (oEvent === "CIERREJABA") {
								this.busquedaJabas();
							} else if (oEvent === "TRANSBORDO") { }
							dialogError.close();
						}.bind(this),
						text: "Cerrar"
					}),
					afterClose: function () {
						dialogError.destroy();
					},
					contentHeight: "400px",
					contentWidth: "400px",
					verticalScrolling: false
				});
				dialogError.open();
			},
			getSplitAppObj: function () {

				var result = this.byId("SplitAppDemo");
				if (!result) {
					jQuery.sap.log.info("SplitApp object can't be found");
				}
				return result;
			},
			evtValidarTamano: function (evt) {
				var valor = evt.getSource().getValue();
				var res = valor.substring(0, 10);
				evt.getSource().setValue(res);
				this.getView().byId("idPesoPesado6").setValue(res);
			},
			pressNotFound: function () {
				var dialog = new sap.m.Dialog({
					icon: "sap-icon://technical-object",
					title: "No se halló",
					type: "Message",
					state: "Error",
					content: new sap.m.Text({
						text: "Submódulo aún sin construir."

					}),
					beginButton: new sap.m.Button({
						text: "Aceptar",
						type: "Emphasized",
						press: function () {
							dialog.close();
							dialog.destroy();

						}
					}),
					afterClose: function () {
						dialog.destroy();
					}
				});

				dialog.open();
			},
			functionDateTime: function () {
				this.getView().byId("DTP3").setDateValue(new Date());
				this.getView().byId("DTP4").setDateValue(new Date());
				this.getView().byId("DTP35").setDateValue(new Date());
				this.getView().byId("DTP45").setDateValue(new Date());
				// this.getView().byId("DTP35Edit").setDateValue(new Date());
				// this.getView().byId("DTP45Edit").setDateValue(new Date());
				// this.getView().byId("DTP32").setDateValue(new Date());
				// this.getView().byId("DTP42").setDateValue(new Date());
				// this.getView().byId("DTP3F").setDateValue(new Date());
				// this.getView().byId("DTP4F").setDateValue(new Date());
				this.getView().byId("DTP5").setDateValue(new Date());
				this.getView().byId("DTP6").setDateValue(new Date());
				this.getView().byId("DTP7").setDateValue(new Date());
				this.getView().byId("DTP8").setDateValue(new Date());
				// this.getView().byId("DTP52").setDateValue(new Date());
				// this.getView().byId("DTP62").setDateValue(new Date());
				// this.getView().byId("DTP72").setDateValue(new Date());
				// this.getView().byId("DTP82").setDateValue(new Date());
				this.getView().byId("DTPGranja1").setDateValue(new Date());
				this.getView().byId("DTPATR3").setDateValue(new Date());

				this.getView().byId("DTPATR4").setDateValue(new Date());
				this.getView().byId("DTPGranjaCap").setDateValue(new Date());
				this.getView().byId("DTPATR3C").setDateValue(new Date());
				this.getView().byId("DTPATR4C").setDateValue(new Date());
				// this.getView().byId("DTPGranjaCap2").setDateValue(new Date());
				this.getView().byId("DTPATR3C2").setDateValue(new Date());

				this.getView().byId("DTPATR4C2").setDateValue(new Date());
				this.getView().byId("DTPGranja1J").setDateValue(new Date());
				this.getView().byId("DTPATR3J").setDateValue(new Date());
				this.getView().byId("DTPATR4J").setDateValue(new Date());
				// this.getView().byId("DTPGranja1Jaba01").setDateValue(new Date());
				// this.getView().byId("DTPATR3J01").setDateValue(new Date());
				// this.getView().byId("DTPATR4J01").setDateValue(new Date());

				// this.getView().byId("DTPGranja12").setDateValue(new Date());
				this.getView().byId("DTPATR32").setDateValue(new Date());
				this.getView().byId("DTPATR42").setDateValue(new Date());

				this.getView().byId("pickerDespacho1").setDateValue(new Date());
				this.getView().byId("pickerIngreso1").setDateValue(new Date());
				this.getView().byId("pickerDespachoBusq01").setDateValue(new Date());
				this.getView().byId("pickerIngresoL").setDateValue(new Date());
				this.getView().byId("pickerIngresoA").setDateValue(new Date());
				this.getView().byId("pickerIngresoA2").setDateValue(new Date());
				this.getView().byId("pickerDespachoBusq02").setDateValue(new Date());
				this.getView().byId("pickerIngresoJ").setDateValue(new Date());
				this.getView().byId("idFecDespAAtr").setDateValue(new Date());
			},

			onSelectCheckBoxMerExt: function (evt) { //MM-20250717-0053-MEJORA

				var sEstadoCheck = evt.getSource().getSelected();
				console.log(sEstadoCheck);

				this.getView().byId("idCbxDocRel").setSelectedKey("91");
				this.getView().byId("idLblDocRelacionado").setText("N° MC");
				this.getView().byId("idLblTipLoc").setText("Cód. de Puerto");
				if (sEstadoCheck) {
					this.getView().byId("idBloque2").setVisible(true); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque3").setVisible(true); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque4").setVisible(true); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque5").setVisible(true); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque6").setVisible(true); //MM-20250717-0053-MEJORA
				} else {
					this.getView().byId("idBloque2").setVisible(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque3").setVisible(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque4").setVisible(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque5").setVisible(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque6").setVisible(false); //MM-20250717-0053-MEJORA
				}

				this.getView().byId("idChkIndVsc").setSelected(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idCbxDocRel").setSelectedKey("91"); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptDocRelacionado").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptNumTransporte").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptNumItem").getValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptContenedor").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptPrecinto").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idCbxCodPrt").setSelectedKey("0"); //MM-20250717-0053-MEJORA
				this.getView().byId("idCbxCodArt").setSelectedKey("0"); //MM-20250717-0053-MEJORA
				this.getView().byId("idCbxCodArt").setVisible(false); //MM-20250717-0053-MEJORA
			},

			onSelectCheckBoxIndVsc: function (evt) { //MM-20250717-0053-MEJORA

				var sEstadoCheck = evt.getSource().getSelected();
				console.log(sEstadoCheck);

				if (sEstadoCheck) {
					this.getView().byId("idIptContenedor").setEnabled(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idIptPrecinto").setEnabled(false); //MM-20250717-0053-MEJORA
				} else {
					this.getView().byId("idIptContenedor").setEnabled(true);  //MM-20250717-0053-MEJORA
					this.getView().byId("idIptPrecinto").setEnabled(true);  //MM-20250717-0053-MEJORA
				}

				this.getView().byId("idIptContenedor").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptPrecinto").setValue(""); //MM-20250717-0053-MEJORA
			},

			onChangeDocRel: function (evt) { //MM-20250717-0053-MEJORA

				var sEstadoCheck = evt.getSource().getSelectedItem()?.getKey()
				console.log(sEstadoCheck);

				this.getView().byId("idIptDocRelacionado").setValue("");
				if (sEstadoCheck === "91") {
					this.getView().byId("idLblDocRelacionado").setText("N° MC");
				} else if (sEstadoCheck === "50") {
					this.getView().byId("idLblDocRelacionado").setText("N° DAM");
				} else if (sEstadoCheck === "52") {
					this.getView().byId("idLblDocRelacionado").setText("N° DS");
				}
			},

			onChangeTipLoc: function (evt) { //MM-20250717-0053-MEJORA

				var sEstadoCheck = evt.getSource().getSelectedItem()?.getKey()
				console.log(sEstadoCheck);

				this.getView().byId("idLblTipLoc").setText("");
				if (sEstadoCheck === "1") {
					this.getView().byId("idLblTipLoc").setText("Cód. de Puerto");
					this.getView().byId("idCbxCodPrt").setVisible(true);
					this.getView().byId("idCbxCodArt").setVisible(false);
				} else if (sEstadoCheck === "2") {
					this.getView().byId("idLblTipLoc").setText("Cód. de Aeropuerto");
					this.getView().byId("idCbxCodPrt").setVisible(false);
					this.getView().byId("idCbxCodArt").setVisible(true);
				}
				this.getView().byId("idCbxCodPrt").setSelectedKey("0");
				this.getView().byId("idCbxCodArt").setSelectedKey("0");
			},

			onLiveChangeDocRelacionado: function (evt) { //MM-20250717-0053-MEJORA

				var sTexto = evt.getSource().getValue().trim().toUpperCase();
				var sComboBox = this.getView().byId("idCbxDocRel").getSelectedItem()?.getKey();
				console.log(sTexto);

				let o_regex = /^01-\d{3}-\d{1}-\d{4}-[1-9]\d{0,5}$/;
				if (sComboBox === "91") {
					o_regex = /^01-\d{3}-\d{1}-\d{4}-[1-9]\d{0,5}$/;
				} else if (sComboBox === "50") {
					o_regex = /^\d{3}-\d{4}-\d{2}-[1-9]\d{0,5}$/;
				} else if (sComboBox === "52") {
					o_regex = /^\d{3}-\d{4}-10-[1-9]\d{0,5}$/;
				}

				this.gDocRelacionado = 0;
				if (sTexto !== undefined && sTexto !== null && sTexto !== "") {
					if (o_regex.test(sTexto)) {
						evt.getSource().setValueState("None");
						evt.getSource().setValueStateText(null);
					} else {
						evt.getSource().setValueState("Error");
						evt.getSource().setValueStateText("Formato inválido.");
						this.gDocRelacionado = 1;
					}
				} else {
					evt.getSource().setValueState("None");
					evt.getSource().setValueStateText(null);
				}

				evt.getSource().setValue(sTexto);
			},

			onLiveChangeNumTransporte: function (evt) { //MM-20250717-0053-MEJORA

				var sTexto = evt.getSource().getValue().trim().toUpperCase();
				var sComboBox = this.getView().byId("idCbxDocRel").getSelectedItem()?.getKey();
				console.log(sTexto);

				let o_regex = /^[A-Z0-9\/\\-]{1,25}$/;

				this.gNumTransporte = 0;
				if (sTexto !== undefined && sTexto !== null && sTexto !== "") {
					if (o_regex.test(sTexto)) {
						evt.getSource().setValueState("None");
						evt.getSource().setValueStateText(null);
					} else {
						evt.getSource().setValueState("Error");
						evt.getSource().setValueStateText("Formato inválido.");
						this.gNumTransporte = 1;
					}
				} else {
					evt.getSource().setValueState("None");
					evt.getSource().setValueStateText(null);
				}

				evt.getSource().setValue(sTexto);
			},

			/* onLiveChangeNumItem: function (evt) { //MM-20250717-0053-MEJORA

				var sTexto = evt.getSource().getValue().trim().toUpperCase();
				var sComboBox = this.getView().byId("idCbxDocRel").getSelectedItem()?.getKey();
				console.log(sTexto);

				let o_regex = "";
				if (sComboBox === "91") {
					o_regex = /^[A-Z]{3}-\d{8}$/;
				} else if (sComboBox === "50") {
					o_regex = /^[A-Z]{3}-\d{8}$/;
				} else if (sComboBox === "52") {
					o_regex = /^[A-Z]{3}-\d{8}$/;
				}

				this.gNumItem = 0;
				if (sTexto !== undefined && sTexto !== null && sTexto !== "") {
					if (o_regex.test(sTexto)) {
						evt.getSource().setValueState("None");
						evt.getSource().setValueStateText(null);
					} else {
						evt.getSource().setValueState("Error");
						evt.getSource().setValueStateText("Formato inválido. Debe ser 3 letras + guión + 8 números");
						this.gNumItem = 1;
					}
				} else {
					evt.getSource().setValueState("None");
					evt.getSource().setValueStateText(null);
				}

				evt.getSource().setValue(sTexto);
			}, */

			onLiveChangeContenedor: function (evt) { //MM-20250717-0053-MEJORA

				var sTexto = evt.getSource().getValue().trim().toUpperCase();
				console.log(sTexto);

				const o_regex = /^[A-Z0-9\/-]{1,17}$/;

				this.gContenedor = 0;
				if (sTexto !== undefined && sTexto !== null && sTexto !== "") {
					if (o_regex.test(sTexto)) {
						evt.getSource().setValueState("None");
						evt.getSource().setValueStateText(null);
					} else {
						evt.getSource().setValueState("Error");
						evt.getSource().setValueStateText("Formato inválido.");
						this.gContenedor = 1;
					}
				} else {
					evt.getSource().setValueState("None");
					evt.getSource().setValueStateText(null);
				}

				evt.getSource().setValue(sTexto);
			},

			onLiveChangePrecinto: function (evt) { //MM-20250717-0053-MEJORA

				var sTexto = evt.getSource().getValue().trim().toUpperCase();
				console.log(sTexto);

				const o_regex = /^(?!^0+(,0+)*$)[A-Z0-9]+(,[A-Z0-9]+)*$/;

				this.gPrecinto = 0;
				if (sTexto !== undefined && sTexto !== null && sTexto !== "") {
					if (o_regex.test(sTexto) && sTexto.length <= 100) {
						evt.getSource().setValueState("None");
						evt.getSource().setValueStateText(null);
					} else {
						evt.getSource().setValueState("Error");
						evt.getSource().setValueStateText("Formato inválido.");
						this.gPrecinto = 1;
					}
				} else {
					evt.getSource().setValueState("None");
					evt.getSource().setValueStateText(null);
				}

				evt.getSource().setValue(sTexto);
			},

			pressGo: function (detalle) {

				this.getView().byId("idBloque1").setVisible(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idBloque2").setVisible(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idBloque3").setVisible(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idBloque4").setVisible(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idBloque5").setVisible(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idBloque6").setVisible(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idChkIndVsc").setSelected(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idChkDocMerExt").setSelected(false); //MM-20250717-0053-MEJORA
				this.getView().byId("idCbxDocRel").setSelectedKey("91"); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptDocRelacionado").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptNumTransporte").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptNumItem").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptContenedor").setValue(""); //MM-20250717-0053-MEJORA
				this.getView().byId("idIptPrecinto").setValue(""); //MM-20250717-0053-MEJORA

				this.functionDateTime();
				var model = this.getView().getModel();
				console.log("DETALLE : " + detalle);
				if (this.idSeccionSAP === "2") {
					this.getView().byId("idColumnCliLavado").setVisible(false);
					this.getView().byId("idColumnCliLavadoCr").setVisible(false);
					this.getView().byId("idColumnCliLavadoEd").setVisible(false);

					this.getView().byId("idColumnPesIni").setVisible(false);
					this.getView().byId("idColumnPesIniCr").setVisible(false);
					this.getView().byId("idColumnPesIniEd").setVisible(false);

					this.getView().byId("idColumnAtrapadoCli").setVisible(false);
					this.getView().byId("idColumnAtrapadoCliEd").setVisible(false);
					this.getView().byId("idColumnAtrapadoCliCr").setVisible(false);
				} else {
					this.getView().byId("idColumnCliLavado").setVisible(true);
					this.getView().byId("idColumnCliLavadoCr").setVisible(true);
					this.getView().byId("idColumnCliLavadoEd").setVisible(true);

					this.getView().byId("idColumnPesIni").setVisible(true);
					this.getView().byId("idColumnPesIniCr").setVisible(true);
					this.getView().byId("idColumnPesIniEd").setVisible(true);

					this.getView().byId("idColumnAtrapadoCli").setVisible(true);
					this.getView().byId("idColumnAtrapadoCliEd").setVisible(true);
					this.getView().byId("idColumnAtrapadoCliCr").setVisible(true);
				}

				var fechaActual = new Date();
				if (detalle === "detail1") {
					try {
						if (this.idSeccionSAP !== "5" && this.idSeccionSAP !== "4") {
							this.getView().byId("idColumnOrdenIngreso").setVisible(true);
						} else {
							this.getView().byId("idColumnOrdenIngreso").setVisible(false);
						}
						this.getView().byId("pickerDespacho1").setDateValue(fechaActual);
						this.getView().byId("combobox2").setValue("TODOS");
						this.getView().byId("combobox1").setValue("TODOS");
						this.getView().byId("combobox3").setValue("TODOS");
						this.busqueda();
						this.ordencreaTransportistaChange();
						//		this.transportistaselectionChange();
						//		this.conductorselectionChange();
						//		this.clienteselectionChange();
						this.getSplitAppObj().to(this.createId(detalle + ""));
					} catch (err) {
						console.log(err);
					}
				} else if (detalle === "detailPesadaInicial") {
					this.getView().byId("idPesFinLink").setVisible(false);
					this.getView().byId("idPesIniLink").setVisible(true);
					this.getView().byId("idPesRefLink").setVisible(false);
					this.getView().byId("idColumnCantJab01").setVisible(true);
					this.getView().byId("idColumnPeso01").setVisible(true);
					this.getView().byId("idColumnCantJab02").setVisible(false);
					this.getView().byId("idColumnPeso02").setVisible(false);

					if (this.idSeccionSAP === "2") {
						this.getView().byId("idColumnCantJab02").setVisible(false);
						this.getView().byId("idColumnCantJab01").setVisible(false);
						this.getView().byId("idLabelCantJab2").setVisible(false);
						this.getView().byId("idLabelEspacioIn01").setVisible(true);
						this.getView().byId("idLabelEspacioIn02").setVisible(true);
						this.getView().byId("idStepPesado").setVisible(false);
						this.getView().byId("idToolbarValorOpc").setVisible(false);
						this.getView().byId("idIncidencialabel").setVisible(false);
						this.getView().byId("idIncidencia").setVisible(false);
					} else {
						this.getView().byId("idLabelCantJab2").setVisible(true);
						this.getView().byId("idLabelEspacioIn01").setVisible(false);
						this.getView().byId("idLabelEspacioIn02").setVisible(false);
						this.getView().byId("idStepPesado").setVisible(true);
						this.getView().byId("idToolbarValorOpc").setVisible(false);
						this.getView().byId("idIncidencialabel").setVisible(true);
						this.getView().byId("idIncidencia").setVisible(true);
					}

					this.getView().byId("pickerIngreso1").setDateValue(fechaActual);
					this.getView().byId("idClienteCombo").setValue("TODOS");
					this.getView().byId("idUbicacionCombo").setValue("TODOS");
					this.tipoPesada = "INICIO";

					this.getView().byId("idUnidadess").setVisible(false);
					this.getView().byId("idUnidadessLabel").setVisible(false);

					model.setProperty("/escenarioPesada", this.tipoPesada);
					this.busquedaPesadaIncial();
					this.ubicacioCreacionnselectionChange();
					this.getView().byId("idTituloPriPesada").setText("Crear Pesada Inicial");
					this.getView().byId("idPesadaTitulo").setText("Listado Pesada Inicio");
					this.getView().byId("idColumnPesadaTicket").setVisible(false);
					this.getView().byId("idColumnPesInicio").setVisible(true);
					this.getView().byId("idColumnPesInicio2").setVisible(true);
					this.getView().byId("idColumnPesFinal").setVisible(false);
					this.getView().byId("idColumnPesFinal2").setVisible(false);
					this.getView().byId("idColumnCierreFinal").setVisible(false);
					this.getView().byId("idListaLink").setCurrentLocationText("Pesada Inicial");
					this.getView().byId("idPanelEditar").setHeaderText("Editar Pesada Inicial");
					this.getView().byId("idPanelCrear").setHeaderText("Crear Pesado Inicial");
					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailPesadaFinal") {

					this.getView().byId("idPesFinLink").setVisible(true);
					this.getView().byId("idPesIniLink").setVisible(false);
					this.getView().byId("idPesRefLink").setVisible(false);
					this.getView().byId("idColumnCantJab01").setVisible(false);
					this.getView().byId("idColumnPeso01").setVisible(false);
					this.getView().byId("idColumnCantJab02").setVisible(true);
					this.getView().byId("idColumnPeso02").setVisible(true);
					if (this.idSeccionSAP === "2") {
						this.getView().byId("idColumnCantJab02").setVisible(false);
						this.getView().byId("idColumnCantJab01").setVisible(false);
						this.getView().byId("idLabelCantJab2").setVisible(false);
						this.getView().byId("idLabelEspacioIn01").setVisible(true);
						this.getView().byId("idLabelEspacioIn02").setVisible(true);
						this.getView().byId("idStepPesado").setVisible(false);
						this.getView().byId("idToolbarValorOpc").setVisible(false);
						this.getView().byId("idIncidencialabel").setVisible(false);
						this.getView().byId("idIncidencia").setVisible(false);
					} else {
						this.getView().byId("idLabelCantJab2").setVisible(true);
						this.getView().byId("idLabelEspacioIn01").setVisible(false);
						this.getView().byId("idLabelEspacioIn02").setVisible(false);
						this.getView().byId("idStepPesado").setVisible(true);
						this.getView().byId("idToolbarValorOpc").setVisible(true);
						this.getView().byId("idIncidencialabel").setVisible(true);
						this.getView().byId("idIncidencia").setVisible(true);
					}

					this.getView().byId("pickerIngreso1").setDateValue(fechaActual);
					this.getView().byId("idClienteCombo").setValue("TODOS");
					this.getView().byId("idUbicacionCombo").setValue("TODOS");
					this.getView().byId("idUnidadess").setVisible(true);
					this.getView().byId("idUnidadessLabel").setVisible(true);
					this.tipoPesada = "FINAL";
					model.setProperty("/escenarioPesada", this.tipoPesada);
					this.busquedaPesadaIncial();
					this.ubicacioCreacionnselectionChange();
					this.getView().byId("idPesadaTitulo").setText("Listado Pesada Final");
					if (this.idSeccionSAP === "2") {
						this.getView().byId("idColumnPesadaTicket").setVisible(false);
					} else {
						this.getView().byId("idColumnPesadaTicket").setVisible(true);
					}

					this.getView().byId("idColumnPesInicio").setVisible(false);
					this.getView().byId("idColumnPesInicio2").setVisible(false);
					this.getView().byId("idColumnPesFinal").setVisible(true);
					this.getView().byId("idColumnPesFinal2").setVisible(true);
					this.getView().byId("idColumnCierreFinal").setVisible(true);
					this.getView().byId("idTituloPriPesada").setText("Crear Pesada Final");
					this.getView().byId("idListaLink").setCurrentLocationText("Pesada Final");
					this.getView().byId("idPanelEditar").setHeaderText("Editar Pesada Final");
					this.getView().byId("idPanelCrear").setHeaderText("Crear Pesado Final");
					detalle = "detailPesadaInicial";
					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailPesadaReferencial") {

					this.getView().byId("idPesFinLink").setVisible(false);
					this.getView().byId("idPesIniLink").setVisible(false);
					this.getView().byId("idPesRefLink").setVisible(true);
					this.getView().byId("idColumnCantJab01").setVisible(false);
					this.getView().byId("idColumnPeso01").setVisible(false);
					this.getView().byId("idColumnCantJab02").setVisible(true);
					this.getView().byId("idColumnPeso02").setVisible(true);
					if (this.idSeccionSAP === "2") {
						this.getView().byId("idColumnCantJab02").setVisible(false);
						this.getView().byId("idColumnCantJab01").setVisible(false);
						this.getView().byId("idLabelCantJab2").setVisible(false);
						this.getView().byId("idLabelEspacioIn01").setVisible(true);
						this.getView().byId("idLabelEspacioIn02").setVisible(true);
						this.getView().byId("idStepPesado").setVisible(false);
						this.getView().byId("idToolbarValorOpc").setVisible(false);
						this.getView().byId("idIncidencialabel").setVisible(false);
						this.getView().byId("idIncidencia").setVisible(false);
					} else {
						this.getView().byId("idLabelCantJab2").setVisible(true);
						this.getView().byId("idLabelEspacioIn01").setVisible(false);
						this.getView().byId("idLabelEspacioIn02").setVisible(false);
						this.getView().byId("idStepPesado").setVisible(true);
						this.getView().byId("idToolbarValorOpc").setVisible(true);
						this.getView().byId("idIncidencialabel").setVisible(true);
						this.getView().byId("idIncidencia").setVisible(true);
					}

					this.getView().byId("pickerIngreso1").setDateValue(fechaActual);
					this.getView().byId("idClienteCombo").setValue("TODOS");
					this.getView().byId("idUbicacionCombo").setValue("TODOS");
					this.getView().byId("idUnidadess").setVisible(true);
					this.getView().byId("idUnidadessLabel").setVisible(true);
					this.tipoPesada = "REF";
					model.setProperty("/escenarioPesada", this.tipoPesada);
					this.busquedaPesadaIncial();
					this.ubicacioCreacionnselectionChange();
					this.getView().byId("idPesadaTitulo").setText("Listado Pesada Referencial");
					this.getView().byId("idColumnPesadaTicket").setVisible(false);
					this.getView().byId("idColumnPesInicio").setVisible(true);
					this.getView().byId("idColumnPesInicio2").setVisible(true);
					this.getView().byId("idColumnPesFinal").setVisible(false);
					this.getView().byId("idColumnPesFinal2").setVisible(false);
					this.getView().byId("idColumnCierreFinal").setVisible(false);

					this.getView().byId("idTituloPriPesada").setText("Crear Pesada Referencial");
					this.getView().byId("idListaLink").setCurrentLocationText("Pesada Referencial");
					this.getView().byId("idPanelEditar").setHeaderText("Editar Pesada Referencial");
					this.getView().byId("idPanelCrear").setHeaderText("Crear Pesado Referencial");
					detalle = "detailPesadaInicial";
					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailLavado") {
					this.getView().byId("pickerIngresoL").setDateValue(fechaActual);
					this.getView().byId("idComboClienteLav1").setValue("TODOS");
					this.getView().byId("idComboUbicacionLav1").setValue("TODOS");
					this.busquedaLavado();
					this.tipoLavado = "ENTRO";
					console.log(this.tipoLavado);
					this.ubicacioCreacionnselectionChange();

					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailAtrapado") {
					this.subEscenario = 3;
					this.getView().byId("pickerIngresoA").setDateValue(fechaActual);
					this.getView().byId("idComboTraCli").setValue("TODOS");
					this.getView().byId("idComboAtrCli").setValue("TODOS");
					if (this.idSeccionSAP === "2") {
						this.getView().byId("idColumnDestinoCerdo").setVisible(true);
						this.getView().byId("idAtrapadoLink").setCurrentLocationText("Embarque");
						this.getView().byId("idTituloAtrapado").setText("Listado Embarque");

						if (this.idEscenarioSAP === "2") {
							this.getView().byId("idLinkTransCrear").setVisible(false);
							this.getView().byId("idLinkVentaGCrear").setVisible(true);
						} else {
							this.getView().byId("idLinkTransCrear").setVisible(true);
							this.getView().byId("idLinkVentaGCrear").setVisible(false);
						}
						this.getView().byId("idLinkVentaCrear").setVisible(false);
						this.getView().byId("idLinkAcopioCrear").setVisible(false);
						this.getView().byId("idLinkTrasladoCrear").setVisible(false);

						this.getView().byId("idLinkAtrapado").setText("Embarque");
						this.getView().byId("idTituloPanelAtrapado01").setText("Crear Embarque");
						this.getView().byId("idTituloPanelAtrapado02").setHeaderText("Ingresar Embarque");
						this.getView().byId("idTituloPanelAtrapado03").setHeaderText("Crear Embarque en Granja");
						this.getView().byId("idLinkAtrapado02").setText("Embarque");

						this.getView().byId("idLabelFeHo01").setText("Fec./Hor. Ingr. embarque");
					} else {
						this.getView().byId("idColumnDestinoCerdo").setVisible(false);
						this.getView().byId("idLinkVentaCrear").setVisible(false);
						this.getView().byId("idLinkAcopioCrear").setVisible(false);
						this.getView().byId("idLinkTrasladoCrear").setVisible(false);
						if (this.idEscenarioSAP === "1") {
							this.getView().byId("idLinkVentaCrear").setVisible(true);
						} else if (this.idEscenarioSAP === "3") {
							this.getView().byId("idLinkAcopioCrear").setVisible(true);
						} else {
							this.getView().byId("idLinkTrasladoCrear").setVisible(true);
						}

						this.getView().byId("idLinkTransCrear").setVisible(false);
						this.getView().byId("idLinkVentaGCrear").setVisible(false);
						if (this.idSeccionSAP === "4") {
							this.getView().byId("idAtrapadoLink").setCurrentLocationText("Captura de aves");
							this.getView().byId("idTituloAtrapado").setText("Listado Captura de aves");
							this.getView().byId("idLinkAtrapado").setText("Captura de aves");
						} else {
							this.getView().byId("idAtrapadoLink").setCurrentLocationText("Atrapado");
							this.getView().byId("idTituloAtrapado").setText("Listado Atrapado");
							this.getView().byId("idLinkAtrapado").setText("Atrapado");

						}
						this.getView().byId("idTituloPanelAtrapado01").setText("Crear Atrapado");
						this.getView().byId("idTituloPanelAtrapado02").setHeaderText("Ingresar Atrapado");
						this.getView().byId("idTituloPanelAtrapado03").setHeaderText("Crear Atrapado en Granja");
						this.getView().byId("idLinkAtrapado02").setText("Atrapado");
						this.getView().byId("idLabelFeHo01").setText("Fec./Hor. Ingreso");
					}
					this.busquedaAtrapado();
					this.productoSelectionChange();
					this.granjaSelectionChange();
					this.destinoSelectionChange();
					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailJabas") {
					this.subEscenario = 4;
					this.getView().byId("pickerIngresoJ").setDateValue(fechaActual);
					this.getView().byId("idComboJabCli").setValue("TODOS");
					this.getView().byId("idComboJabTrans").setValue("TODOS");
					this.getView().byId("idTablaJabaGranja").clearSelection();
					this.getView().byId("idCantJabaMacho2Crear").setValue("0");
					this.busquedaJabas();
					this.ordencreaClienteChange();
					this.productoSelectionChange();
					this.granjaSelectionChange();
					this.destinoSelectionChange();
					if (this.idSeccionSAP === "1") {
						if (this.idEscenarioSAP === "2") {
							this.getView().byId("idTitlePesado").setText("Listado Pesado por Jabas");
							this.getView().byId("idLinkPesado02").setText("Pesado por Jabas");
							this.getView().byId("idLinkJaba").setText("Pesado por Jabas");
							this.getView().byId("idListaLinkPesado").setCurrentLocationText("Pesado por Jabas");
						} else {
							this.getView().byId("idTitlePesado").setText("Listado Pesado Acopio");
							this.getView().byId("idLinkPesado02").setText("Pesado Acopio");
							this.getView().byId("idLinkJaba").setText("Pesado Acopio");
							this.getView().byId("idListaLinkPesado").setCurrentLocationText("Pesado Acopio");
						}
					} else if (this.idSeccionSAP === "2") { /* ticke0098 */
						if (this.idEscenarioSAP === "3") {
							this.getView().byId("idTitlePesado").setText("Listado Pesaje en embarcadero");
							this.getView().byId("idLinkPesado02").setText("Pesaje en embarcadero");
							this.getView().byId("idLinkJaba").setText("Pesaje en embarcadero");
							this.getView().byId("idListaLinkPesado").setCurrentLocationText("Pesaje en embarcadero");
						} else {

						}
					}/* ticke0098 */
					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailngresoOrdenPesado2") {

					detalle = "detailngresoOrdenPesado";
					this.getView().byId("idButtonCrearPesada").setVisible(true);
					this.getView().byId("idButtonCrearLavado").setVisible(false);
					if (this.tipoPesada === "INICIO") {
						this.getView().byId("idLinkPesada").setVisible(true);
						this.getView().byId("idLinkFinal").setVisible(false);
					} else if (this.tipoPesada === "FINAL") {
						this.getView().byId("idLinkFinal").setVisible(true);
						this.getView().byId("idLinkPesada").setVisible(false);
					} else {
						this.getView().byId("idLinkRef").setVisible(true);
					}
					this.getView().byId("idLinkLavado").setVisible(false);

					this.getView().byId("idLinkAtrapado").setVisible(false);
					this.getView().byId("idButtonCrearAtrapado").setVisible(false);

					this.getView().byId("idLinkJaba").setVisible(false);
					this.getView().byId("idButtonCrearJaba").setVisible(false);
					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailngresoOrdenAtrapado2") {
					detalle = "detailngresoOrdenPesado";
					this.getView().byId("idButtonCrearPesada").setVisible(false);
					this.getView().byId("idButtonCrearLavado").setVisible(false);
					if (this.tipoPesada === "INICIO") {
						this.getView().byId("idLinkPesada").setVisible(false);
						this.getView().byId("idLinkFinal").setVisible(false);
					} else if (this.tipoPesada === "FINAL") {
						this.getView().byId("idLinkFinal").setVisible(false);
						this.getView().byId("idLinkPesada").setVisible(false);
					} else {
						this.getView().byId("idLinkFinal").setVisible(false);
					}
					this.getView().byId("idLinkLavado").setVisible(false);
					this.getView().byId("idLinkRef").setVisible(false);
					this.getView().byId("idLinkAtrapado").setVisible(true);
					this.getView().byId("idButtonCrearAtrapado").setVisible(true);

					this.getView().byId("idLinkJaba").setVisible(false);
					this.getView().byId("idButtonCrearJaba").setVisible(false);
					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailngresoOrdenJabas2") {
					detalle = "detailngresoOrdenPesado";
					this.getView().byId("idButtonCrearPesada").setVisible(false);
					this.getView().byId("idButtonCrearLavado").setVisible(false);
					if (this.tipoPesada === "INICIO") {
						this.getView().byId("idLinkPesada").setVisible(false);
						this.getView().byId("idLinkFinal").setVisible(false);
					} else if (this.tipoPesada === "FINAL") {
						this.getView().byId("idLinkFinal").setVisible(false);
						this.getView().byId("idLinkPesada").setVisible(false);
					} else {
						this.getView().byId("idLinkFinal").setVisible(false);
					}
					this.getView().byId("idLinkLavado").setVisible(false);
					this.getView().byId("idLinkRef").setVisible(false);
					this.getView().byId("idLinkAtrapado").setVisible(false);
					this.getView().byId("idButtonCrearAtrapado").setVisible(false);
					this.getView().byId("idLinkJaba").setVisible(true);
					this.getView().byId("idButtonCrearJaba").setVisible(true);
					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailngresoOrdenLavado2") {
					detalle = "detailngresoOrdenPesado";
					this.getView().byId("idButtonCrearPesada").setVisible(false);
					this.getView().byId("idButtonCrearLavado").setVisible(true);
					if (this.tipoPesada === "INICIO") {
						this.getView().byId("idLinkPesada").setVisible(false);
						this.getView().byId("idLinkFinal").setVisible(false);
					} else if (this.tipoPesada === "FINAL") {
						this.getView().byId("idLinkFinal").setVisible(false);
						this.getView().byId("idLinkPesada").setVisible(false);
					} else {
						this.getView().byId("idLinkFinal").setVisible(false);
					}
					this.getView().byId("idLinkLavado").setVisible(true);
					this.getView().byId("idLinkRef").setVisible(false);
					this.getView().byId("idLinkAtrapado").setVisible(false);
					this.getView().byId("idButtonCrearAtrapado").setVisible(false);

					this.getView().byId("idLinkJaba").setVisible(false);
					this.getView().byId("idButtonCrearJaba").setVisible(false);
					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailLavadoOrdenPesado" || detalle ===
					"detailAtrapadoOrdenIngreso") {
					var listTablaOrdenes = model.getProperty("/listTablaOrdenes");
					var vectorOrden = [];
					var llaveOrden = {};
					for (var i = 0; i < listTablaOrdenes.length; i++) {
						llaveOrden = {};
						llaveOrden = listTablaOrdenes[i];
						llaveOrden.seleccionado = false;
						vectorOrden.push(llaveOrden);
					}
					model.setProperty("/listTablaBusOrdenes", vectorOrden);
					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailngresoOrdenPesado" || detalle === "detailngresoOrdenLavado" ||
					detalle === "detailngresoOrdenAtrapado" || detalle === "detailngresoOrdenJabas") {

					this.ordenIngPes = null;
					this.getView().byId("pickerDespachoBusq01").setDateValue(fechaActual);
					this.getView().byId("idComboVehiBusq01").setValue("TODOS");
					this.getView().byId("idComboTransBusq01").setValue("TODOS");
					this.getView().byId("idComboConducBusq01").setValue("TODOS");
					var combo1 = "idComboVehiBusq01";
					var combo2 = "idComboTransBusq01";
					var combo3 = "idComboConducBusq01";
					var boton = "idFilterBusq01";
					var mensaje = "idFecBusqMensaje01";
					var fechaC = "pickerDespachoBusq01";
					var tabla = "idTableOIBusq01";
					console.log("LLEGO detailngresoOrdenPesado");

					if (detalle === "detailngresoOrdenPesado") {
						this.getView().byId("idButtonCrearPesada").setVisible(true);
						this.getView().byId("idButtonCrearLavado").setVisible(false);
						if (this.tipoPesada === "INICIO") {
							this.tipoBusOI = "PESININU";
							this.busqueda2(combo1, combo2, combo3, boton, mensaje, fechaC, tabla);
							this.getView().byId("idLinkPesada").setVisible(true);
							this.getView().byId("idLinkFinal").setVisible(false);
						} else if (this.tipoPesada === "FINAL") {
							this.tipoBusOI = "PESFINU";
							this.busqueda2(combo1, combo2, combo3, boton, mensaje, fechaC, tabla);
							this.getView().byId("idLinkFinal").setVisible(true);
							this.getView().byId("idLinkPesada").setVisible(false);
						} else {
							this.tipoBusOI = "PESREFNU";
							this.busqueda2(combo1, combo2, combo3, boton, mensaje, fechaC, tabla);
							this.getView().byId("idLinkRef").setVisible(true);
						}
						this.getView().byId("idLinkLavado").setVisible(false);
						// this.getView().byId("idLinkRef").setVisible(false);
						this.getView().byId("idLinkAtrapado").setVisible(false);
						this.getView().byId("idButtonCrearAtrapado").setVisible(false);

						this.getView().byId("idLinkJaba").setVisible(false);
						this.getView().byId("idButtonCrearJaba").setVisible(false);
					} else if (detalle === "detailngresoOrdenLavado") {
						this.tipoBusOI = "LAVNU";

						this.busqueda2(combo1, combo2, combo3, boton, mensaje, fechaC, tabla);
						detalle = "detailngresoOrdenPesado";
						this.getView().byId("idButtonCrearPesada").setVisible(false);
						this.getView().byId("idButtonCrearLavado").setVisible(true);
						if (this.tipoPesada === "INICIO") {
							this.getView().byId("idLinkPesada").setVisible(false);
							this.getView().byId("idLinkFinal").setVisible(false);
						} else if (this.tipoPesada === "FINAL") {
							this.getView().byId("idLinkFinal").setVisible(false);
							this.getView().byId("idLinkPesada").setVisible(false);
						} else {
							this.getView().byId("idLinkFinal").setVisible(false);
						}
						this.getView().byId("idLinkLavado").setVisible(true);
						this.getView().byId("idLinkRef").setVisible(false);
						this.getView().byId("idLinkAtrapado").setVisible(false);
						this.getView().byId("idButtonCrearAtrapado").setVisible(false);

						this.getView().byId("idLinkJaba").setVisible(false);
						this.getView().byId("idButtonCrearJaba").setVisible(false);
					} else if (detalle === "detailngresoOrdenAtrapado") {
						this.tipoBusOI = "CAPAVNU";
						this.busqueda2(combo1, combo2, combo3, boton, mensaje, fechaC, tabla);
						detalle = "detailngresoOrdenPesado";
						this.getView().byId("idButtonCrearPesada").setVisible(false);
						this.getView().byId("idButtonCrearLavado").setVisible(false);
						if (this.tipoPesada === "INICIO") {
							this.getView().byId("idLinkPesada").setVisible(false);
							this.getView().byId("idLinkFinal").setVisible(false);
						} else if (this.tipoPesada === "FINAL") {
							this.getView().byId("idLinkFinal").setVisible(false);
							this.getView().byId("idLinkPesada").setVisible(false);
						} else {
							this.getView().byId("idLinkFinal").setVisible(false);
						}
						this.getView().byId("idLinkLavado").setVisible(false);
						this.getView().byId("idLinkRef").setVisible(false);
						this.getView().byId("idLinkAtrapado").setVisible(true);
						this.getView().byId("idButtonCrearAtrapado").setVisible(true);

						this.getView().byId("idLinkJaba").setVisible(false);
						this.getView().byId("idButtonCrearJaba").setVisible(false);
					} else if (detalle === "detailngresoOrdenJabas") {
						this.getView().byId("idLinkRef").setVisible(false);
						this.tipoBusOI = "PESJANU";
						if (this.idEscenarioSAP == "3") {
							this.tipoBusOI = "PESACNU";
						}
						this.busqueda2(combo1, combo2, combo3, boton, mensaje, fechaC, tabla);
						detalle = "detailngresoOrdenPesado";
						this.getView().byId("idButtonCrearPesada").setVisible(false);
						this.getView().byId("idButtonCrearLavado").setVisible(false);
						if (this.tipoPesada === "INICIO") {
							this.getView().byId("idLinkPesada").setVisible(false);
							this.getView().byId("idLinkFinal").setVisible(false);
						} else if (this.tipoPesada === "FINAL") {
							this.getView().byId("idLinkFinal").setVisible(false);
							this.getView().byId("idLinkPesada").setVisible(false);
						} else {
							this.getView().byId("idLinkFinal").setVisible(false);
						}
						this.getView().byId("idLinkLavado").setVisible(false);

						this.getView().byId("idLinkAtrapado").setVisible(false);
						this.getView().byId("idButtonCrearAtrapado").setVisible(false);

						this.getView().byId("idLinkJaba").setVisible(true);
						this.getView().byId("idButtonCrearJaba").setVisible(true);
					}

					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailCrearPesada") {

					if (this.ordenIngPes !== null) {
						var vector = [];
						vector.push(this.ordenIngPes);
						model.setProperty("/ordeIngSeleccionado", vector);
						this.getView().byId("idTicketPesada").setValue("");
						this.getView().byId("idOrdenIngresoSeleccionado").getBinding("rows").refresh(true);
						this.getSplitAppObj().to(this.createId(detalle + ""));
						var firstItem = this.getView().byId("idComboUbicacion").getItems()[0];
						this.getView().byId("idComboUbicacion").setSelectedItem(firstItem, true);
						if (this.idSeccionSAP === "2") {
							this.getView().byId("idToolbarValorOpc").setVisible(false);
							this.getView().byId("idIncidencia").setVisible(false);
							this.getView().byId("idUnidadessLabel").setVisible(false);
							this.getView().byId("idUnidadess").setVisible(false);
						} else {
							if (this.tipoPesada === "FINAL") {
								this.getView().byId("idToolbarValorOpc").setVisible(true);
								this.getView().byId("idIncidencia").setVisible(true);
								this.getView().byId("idUnidadessLabel").setVisible(true);
								this.getView().byId("idUnidadess").setVisible(true);
								this.ubicacioCreacionnselectionChange();
								this.unidadesPesFinalSelectionChange();
							} else {
								this.getView().byId("idToolbarValorOpc").setVisible(false);
								this.getView().byId("idIncidencia").setVisible(false);
								this.getView().byId("idUnidadessLabel").setVisible(false);
								this.getView().byId("idUnidadess").setVisible(false);
							}

						}

					} else {
						var dialogMensaje = new sap.m.Dialog({
							draggable: true,
							resizable: true,
							icon: "sap-icon://insurance-car",
							title: "Orden de Ingreso sin seleccionar",
							content: new sap.m.Text({
								text: "Se requiere seleccionar una orden de ingreso."

							}),
							type: "Message",
							state: "Error",
							beginButton: new sap.m.Button({
								text: "Cerrar",
								press: function () {
									dialogMensaje.close();
								}.bind(this)
							}),
							afterClose: function () {
								dialogMensaje.destroy();
							},
							verticalScrolling: false
						});
						dialogMensaje.open();
					}

				} else if (detalle === "detailCrearLavado") {
					if (this.ordenIngPes !== null) {
						if (this.idSeccionSAP === "2" || this.idSeccionSAP === "3") {
							this.getView().byId("idLabelCantJab").setVisible(false);
							this.getView().byId("idJabas").setVisible(false);
							this.getView().byId("idCampoVacio01").setVisible(true);
							this.getView().byId("idCampoVacio02").setVisible(true);
						} else {
							this.getView().byId("idLabelCantJab").setVisible(true);
							this.getView().byId("idJabas").setVisible(true);
							this.getView().byId("idCampoVacio01").setVisible(false);
							this.getView().byId("idCampoVacio02").setVisible(false);
						}
						var vector = [];
						vector.push(this.ordenIngPes);
						model.setProperty("/ordeIngSeleccionado", vector);
						this.getView().byId("idOrdenIngresoSeleccionado3").getBinding("rows").refresh(true);
						this.getSplitAppObj().to(this.createId(detalle + ""));
						var firstItem = this.getView().byId("idComboUbicacionLav").getItems()[0];
						this.getView().byId("idComboUbicacionLav").setSelectedItem(firstItem, true);
						var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
						var llaveOrdenPeso;
						this.tipoLavado = "ENTRO";
						this.ubicacioCreacionnselectionChange();
						llaveOrdenPeso = ordeIngSeleccionado[0].ID;
						var ID = "CJABPESI";
						var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + llaveOrdenPeso + "/" +
							null +
							"/" + null +
							"/" + null + "/" + null;
						console.log(texto);
						var objeto = this.funcionAjax(texto);
						console.log(objeto.contenido.ITAB[0]);
						//this.getView().byId("idJabas").setValue();
						this.getView().byId("idJabas").setValue(objeto.contenido.ITAB[0].CANTIDAD_JABAS);
					} else {
						var dialogMensaje = new sap.m.Dialog({
							draggable: true,
							resizable: true,
							icon: "sap-icon://insurance-car",
							title: "Orden de Ingreso sin seleccionar",
							content: new sap.m.Text({
								text: "Se requiere seleccionar una orden de ingreso."

							}),
							type: "Message",
							state: "Error",
							beginButton: new sap.m.Button({
								text: "Cerrar",
								press: function () {
									dialogMensaje.close();
								}.bind(this)
							}),
							afterClose: function () {
								dialogMensaje.destroy();
							},
							verticalScrolling: false
						});
						dialogMensaje.open();
					}

				} else if (detalle === "detailCrearJaba") {
					this.correlativoPesoPromJava = 0;
					if (this.ordenIngPes !== null) {
						try {
							var vector = [];
							vector.push(this.ordenIngPes);
							this.conteoGranja = 0;
							this.proveedorSelectionChange();
							this.getView().byId("idAgregarJabaDet").setEnabled(false);
							this.getView().byId("idTablaJabaGranja").clearSelection();
							model.setProperty("/ordeIngSeleccionado", vector);
							model.setProperty("/orgJabasGranja", []);
							model.setProperty("/ordeIngSeleccionadoGranja", []);
							model.setProperty("/listTablaJabaAgregado", []);
							if (this.getView().byId("idComboGranjaJaba").getItems().length !== 0) {
								var firstItem = this.getView().byId("idComboGranjaJaba").getItems()[0];
								this.getView().byId("idComboGranjaJaba").setSelectedItem(firstItem, true);
							}
							// if (this.getView().byId("idComboClienteJaba").getItems().length !== 0) {
							// 	var firstItem = this.getView().byId("idComboClienteJaba").getItems()[0];
							// 	this.getView().byId("idComboClienteJaba").setSelectedItem(firstItem, true);
							// }
							if (this.getView().byId("idProductoJabas").getItems().length !== 0) {
								var firstItem = this.getView().byId("idProductoJabas").getItems()[0];
								this.getView().byId("idProductoJabas").setSelectedItem(firstItem, true);
							}
							if (this.getView().byId("idSexoJaba").getItems().length !== 0) {
								var firstItem = this.getView().byId("idSexoJaba").getItems()[0];
								this.getView().byId("idSexoJaba").setSelectedItem(firstItem, true);
							}

							this.getView().byId("idDocPart1J").setValue("");
							this.getView().byId("idDocPart2J").setValue("");
							this.getView().byId("DTPGranja1J").setDateValue(new Date());
							// this.getView().byId("DTPGranja2J").setDateValue(new Date());
							this.getView().byId("DTPATR3J").setDateValue(new Date());
							this.getView().byId("DTPATR4J").setDateValue(new Date());

							this.getView().byId("idGalponJabas").setEnabled(false);
							this.getView().byId("idcorralJabas").setEnabled(false);
							this.getView().byId("idProveedorJaba").setEnabled(false);
							this.getView().byId("idProductoJabas").setEnabled(false);
							this.getView().byId("idCheckBoxDescarte").setEnabled(false);
							this.getView().byId("DTPATR3J").setEnabled(false);
							this.getView().byId("DTPATR4J").setEnabled(false);
							this.getView().byId("idCantJabaMacho2Crear").setEnabled(false);
							this.getView().byId("idPolloJabaMacho2Crear").setEnabled(false);
							//this.getView().byId("idcorralJabas").setEnabled(false);

							// this.getView().byId("idPesoPromMJ").setEnabled(false);
							this.getView().byId("idPesoPromHJ").setEnabled(false);
							this.getView().byId("idSexoJaba").setEnabled(false);
							this.getView().byId("idToolbarPesadoGalpon").setVisible(true);

							this.getView().byId("idColumnPesCorral").setVisible(true);
							this.getView().byId("idColumnPesTipo").setVisible(true);
							this.getView().byId("idLabelPesPollxJab").setText("Pollos por Jaba");
							this.getView().byId("idLabelPesPollCant").setText("Cantidad Total de pollos");
							this.getView().byId("idTextCantTotal").setText("Cant. Total Pollos");
							this.getView().byId("idColumnDescarte").setVisible(false);
							this.getView().byId("idLabelDescarte").setVisible(false);
							this.getView().byId("idCheckBoxDescarte").setVisible(false);
							this.getView().byId("idLabelDescarteVac01").setVisible(true);
							this.getView().byId("idLabelDescarteVac02").setVisible(true);
							if (this.idSeccionSAP === "1") {
								this.getView().byId("idLinkVentcerdo").setVisible(false);/* ticket098 */
								if (this.idEscenarioSAP === "2") {
									this.getView().byId("idLinkAcopioCrear02").setVisible(false);
									this.getView().byId("idLinkVentaCrear02").setVisible(true);
									this.getView().byId("idLinkVentaVenta").setVisible(false);
									this.getView().byId("idPesoPromJaba").setWidth("12%");
									this.getView().byId("idPesoPromJaba").setEditable(false);
									this.getView().byId("idAgregarPesoProm01").setVisible(true);
								} else {
									this.getView().byId("idLinkVentaVenta").setVisible(false);
									this.getView().byId("idLinkAcopioCrear02").setVisible(true);
									this.getView().byId("idLinkVentaCrear02").setVisible(false);

									this.getView().byId("idPesoPromJaba").setWidth("20%");
									this.getView().byId("idPesoPromJaba").setEditable(true);
									this.getView().byId("idAgregarPesoProm01").setVisible(false);

									
								}
							} else if (this.idSeccionSAP === "3") {
								this.getView().byId("idTextCantTotal").setText("Cant. Total Gallinas");
								this.getView().byId("idLinkVentaVenta").setVisible(true);
								this.getView().byId("idLinkVentaCrear02").setVisible(false);
								this.getView().byId("idLinkAcopioCrear02").setVisible(false);
								this.getView().byId("idToolbarPesadoGalpon").setVisible(false);
								this.getView().byId("idColumnPesCorral").setVisible(false);
								this.getView().byId("idColumnPesTipo").setVisible(false);
								this.getView().byId("idPesoPromJaba").setWidth("12%");
								this.getView().byId("idPesoPromJaba").setEditable(false);
								this.getView().byId("idAgregarPesoProm01").setVisible(true);
								this.getView().byId("idLabelPesPollxJab").setText("Gallinas por Jaba");
								this.getView().byId("idLabelPesPollCant").setText("Cantidad Total de gallinas");
								this.getView().byId("idColumnDescarte").setVisible(true);
								this.getView().byId("idLabelDescarte").setVisible(true);
								this.getView().byId("idCheckBoxDescarte").setVisible(true);
								this.getView().byId("idLabelDescarteVac01").setVisible(false);
								this.getView().byId("idLabelDescarteVac02").setVisible(false);

							} else if (this.idSeccionSAP === "2") { /* ticket0098 */
								if (this.idEscenarioSAP === "3") {
									this.getView().byId("idLinkAcopioCrear02").setVisible(false);
									this.getView().byId("idLinkVentcerdo").setVisible(true);
									this.getView().byId("idLinkVentaVenta").setVisible(false);

									this.getView().byId("idPesoPromJaba").setWidth("12%");
									this.getView().byId("idPesoPromJaba").setEditable(false);

									this.getView().byId("idAgregarPesoProm01").setVisible(true);
								}
							} /* ticket0098 */
							//	asdasd
							// this.getView().byId("idLoteMtechJaba").setEnabled(false);
						} catch (err) {
							console.log(err);
						}
						this.getSplitAppObj().to(this.createId(detalle + ""));
					} else {
						var dialogMensaje = new sap.m.Dialog({
							draggable: true,
							resizable: true,
							icon: "sap-icon://insurance-car",
							title: "Orden de Ingreso sin seleccionar",
							content: new sap.m.Text({
								text: "Se requiere seleccionar una orden de ingreso."

							}),
							type: "Message",
							state: "Error",
							beginButton: new sap.m.Button({
								text: "Cerrar",
								press: function () {
									dialogMensaje.close();
								}.bind(this)
							}),
							afterClose: function () {
								dialogMensaje.destroy();
							},
							verticalScrolling: false
						});
						dialogMensaje.open();
					}
				} else if (detalle === "detailCrearAtrapado") {

					if (this.ordenIngPes !== null) {
						model.setProperty("/listaLoteMtche", []);
						this.getView().byId("idComboLoteMtech").setEnabled(false);
						this.getView().byId("idComboLoteMtech2").setEnabled(false);
						if (this.idSeccionSAP === "2") {
							this.getView().byId("idToolbarLoteMtech").setVisible(true);
							this.getView().byId("idColumnLoteMtech").setVisible(true);
						} else {
							this.getView().byId("idToolbarLoteMtech").setVisible(false);
							this.getView().byId("idColumnLoteMtech").setVisible(false);
						}
						if (this.idSeccionSAP === "4") {
							try {

								var vector = [];
								detalle = "detailCrearCapturaAve";
								vector.push(this.ordenIngPes);
								this.conteoGranja = 0;
								this.proveedorSelectionChange();
								this.getView().byId("idAgregarAtrapado").setEnabled(false);
								this.getView().byId("idTablaAtrapadoGranja").clearSelection();
								model.setProperty("/ordeIngSeleccionado", vector);
								model.setProperty("/orgAtrapadoGranja", []);
								model.setProperty("/ordeIngSeleccionadoGranja", []);
								model.setProperty("/listTablaAtrapadoAgregado", []);
								if (this.getView().byId("idComboGranjaCap").getItems().length !== 0) {
									var firstItem = this.getView().byId("idComboGranjaCap").getItems()[0];
									this.getView().byId("idComboGranjaCap").setSelectedItem(firstItem, true);
								}
								if (this.getView().byId("idComboDestinoCap").getItems().length !== 0) {
									if (this.idSeccionSAP === "2") {
										this.destinoSelectionxDefecto();
									} else {
										var firstItem = this.getView().byId("idComboDestinoCap").getItems()[0];
										this.getView().byId("idComboDestinoCap").setSelectedItem(firstItem, true);
									}
								}
								if (this.getView().byId("idProductoAtrapadoC").getItems().length !== 0) {
									var firstItem = this.getView().byId("idProductoAtrapadoC").getItems()[0];
									this.getView().byId("idProductoAtrapadoC").setSelectedItem(firstItem, true);
									this.selectProductoAtrapado();
								}
								this.getView().byId("DTPGranjaCap").setDateValue(new Date());

								// this.getView().byId("idLoteMtechAtrapado").setEnabled(false);
								this.getView().byId("idProductoAtrapadoC").setEnabled(false);
								this.getView().byId("idGalponAtrapadoC").setEnabled(false);
								this.getView().byId("idProveedorJaba222").setEnabled(false);
								this.getView().byId("idCorralAtrapadoC").setEnabled(false);
								this.getView().byId("DTPATR3C").setEnabled(false);
								this.getView().byId("DTPATR4C").setEnabled(false);

								this.getView().byId("idCantJabaCap").setEnabled(false);
								this.getView().byId("idPesoPromMCap").setEnabled(false);

								this.getView().byId("idPolloJabaCap").setEnabled(false);
								this.getView().byId("idAgregarCaptura").setEnabled(false);
							} catch (err) {
								console.log(err);
							}
						} else {
							try {
								if (this.idSeccionSAP === "2") {
									this.getView().byId("idToolbarAtrapadoCer").setVisible(true);
									this.getView().byId("idToolbarAtrapado01").setVisible(false);
									this.getView().byId("idToolbarAtrapado02").setVisible(false);
									this.getView().byId("idToolbarAtrapado03").setVisible(false);
									//COLUMNAS 
									this.getView().byId("idColumnCantCerdo").setVisible(true);
									this.getView().byId("idColumnPesoRef").setVisible(true);
									this.getView().byId("idColumnCantJabMac").setVisible(false);
									this.getView().byId("idColumnCantJabHem").setVisible(false);
									this.getView().byId("idColumnPolJabMac").setVisible(false);
									this.getView().byId("idColumnPolJabHem").setVisible(false);
									this.getView().byId("idColumnPesPromMac").setVisible(false);
									this.getView().byId("idColumnPesPromHem").setVisible(false);

								} else {
									this.getView().byId("idToolbarAtrapadoCer").setVisible(false);
									this.getView().byId("idToolbarAtrapado01").setVisible(true);
									this.getView().byId("idToolbarAtrapado02").setVisible(true);
									this.getView().byId("idToolbarAtrapado03").setVisible(true);
									//COLUMNAS 
									this.getView().byId("idColumnCantCerdo").setVisible(false);
									this.getView().byId("idColumnPesoRef").setVisible(false);
									this.getView().byId("idColumnCantJabMac").setVisible(true);
									this.getView().byId("idColumnCantJabHem").setVisible(true);
									this.getView().byId("idColumnPolJabMac").setVisible(true);
									this.getView().byId("idColumnPolJabHem").setVisible(true);
									this.getView().byId("idColumnPesPromMac").setVisible(true);
									this.getView().byId("idColumnPesPromHem").setVisible(true);
								}

								var vector = [];
								vector.push(this.ordenIngPes);
								this.conteoGranja = 0;
								this.proveedorSelectionChange();
								this.getView().byId("idAgregarAtrapado").setEnabled(false);
								this.getView().byId("idTablaAtrapadoGranja").clearSelection();
								model.setProperty("/ordeIngSeleccionado", vector);
								model.setProperty("/orgAtrapadoGranja", []);
								model.setProperty("/ordeIngSeleccionadoGranja", []);
								model.setProperty("/listTablaAtrapadoAgregado", []);
								if (this.getView().byId("idComboGranjaAtr").getItems().length !== 0) {
									var firstItem = this.getView().byId("idComboGranjaAtr").getItems()[0];
									this.getView().byId("idComboGranjaAtr").setSelectedItem(firstItem, true);
								}
								if (this.getView().byId("idComboDestinoAtr").getItems().length !== 0) {
									if (this.idSeccionSAP === "2") {
										this.destinoSelectionxDefecto();
									} else {
										var firstItem = this.getView().byId("idComboDestinoAtr").getItems()[0];
										this.getView().byId("idComboDestinoAtr").setSelectedItem(firstItem, true);
									}
								}
								if (this.getView().byId("idProductoAtrapado").getItems().length !== 0) {
									var firstItem = this.getView().byId("idProductoAtrapado").getItems()[0];
									this.getView().byId("idProductoAtrapado").setSelectedItem(firstItem, true);
									this.selectProductoAtrapado();
								}
								this.getView().byId("DTPGranja1").setDateValue(new Date());

								// this.getView().byId("idLoteMtechAtrapado").setEnabled(false);
								this.getView().byId("idPesoPromM").setEnabled(false);
								this.getView().byId("idCantCerdos").setEnabled(false);
								this.getView().byId("idPesoPromH").setEnabled(false);
								this.getView().byId("idPolloJabaHembra").setEnabled(false);
								this.getView().byId("idCantJabaHembra").setEnabled(false);
								this.getView().byId("idCantJabaMacho").setEnabled(false);
								this.getView().byId("DTPATR3").setEnabled(false);
								this.getView().byId("idPesoReferencialCerdo").setEnabled(false);
								this.getView().byId("DTPATR4").setEnabled(false);
								this.getView().byId("idGalponAtrapado").setEnabled(false);
								this.getView().byId("idProductoAtrapado").setEnabled(false);
								this.getView().byId("idPolloJabaMacho").setEnabled(false);
								this.getView().byId("idCorralAtrapado").setEnabled(false);
								this.getView().byId("idProveedorJaba2").setEnabled(false);
								if (this.idSeccionSAP === "1") {
									this.getView().byId("idToolbarCorral").setVisible(true);
									this.getView().byId("idToolbarCorral2").setVisible(true);
									this.getView().byId("idColumnCorral").setVisible(true);
									this.getView().byId("idColumnProveedor").setVisible(true);
								} else {
									this.getView().byId("idToolbarCorral").setVisible(false);
									this.getView().byId("idToolbarCorral2").setVisible(false);
									this.getView().byId("idColumnCorral").setVisible(false);
									this.getView().byId("idColumnProveedor").setVisible(false);
								}
							} catch (err) {
								console.log(err);
							}
						}
						this.getSplitAppObj().to(this.createId(detalle + ""));

					} else {
						var dialogMensaje = new sap.m.Dialog({
							draggable: true,
							resizable: true,
							icon: "sap-icon://insurance-car",
							title: "Orden de Ingreso sin seleccionar",
							content: new sap.m.Text({
								text: "Se requiere seleccionar una orden de ingreso."

							}),
							type: "Message",
							state: "Error",
							beginButton: new sap.m.Button({
								text: "Cerrar",
								press: function () {
									dialogMensaje.close();
								}.bind(this)
							}),
							afterClose: function () {
								dialogMensaje.destroy();
							},
							verticalScrolling: false
						});
						dialogMensaje.open();
					}
				} else if (detalle === "escenarioG") {
					this.idEscenarioSAP = "2";
					this.idSeccionSAP = "3";
					model.setProperty("/idEscenarioSAP", this.idEscenarioSAP);
					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.mostrarLinkSeccion();
				} else if (detalle === "escenarioc") {/* ticket0098 */
					this.idEscenarioSAP = "3";
					this.idSeccionSAP = "2";
					model.setProperty("/idEscenarioSAP", this.idEscenarioSAP);
					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.mostrarLinkSeccion();					
				} else if (detalle === "escenarioP") {
					this.idEscenarioSAP = "4";
					this.idSeccionSAP = "4";
					model.setProperty("/idEscenarioSAP", this.idEscenarioSAP);
					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.mostrarLinkSeccion();
				} else if (detalle === "escenario1") {
					this.idEscenarioSAP = "1";
					this.idSeccionSAP = "1";
					model.setProperty("/idEscenarioSAP", this.idEscenarioSAP);
					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.mostrarLinkSeccion();
				} else if (detalle === "escenario2") {
					this.idEscenarioSAP = "2";
					this.idSeccionSAP = "1";
					model.setProperty("/idEscenarioSAP", this.idEscenarioSAP);
					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.mostrarLinkSeccion();
				} else if (detalle === "escenario3") {
					this.idEscenarioSAP = "3";
					this.idSeccionSAP = "1";
					model.setProperty("/idEscenarioSAP", this.idEscenarioSAP);
					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.mostrarLinkSeccion();
				} else if (detalle === "escenario4") {
					this.idEscenarioSAP = "4";
					this.idSeccionSAP = "1";
					model.setProperty("/idEscenarioSAP", this.idEscenarioSAP);
					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.mostrarLinkSeccion();
				} else if (detalle === "escenarioC1") {
					this.idEscenarioSAP = "8";
					this.idSeccionSAP = "2";
					model.setProperty("/idEscenarioSAP", this.idEscenarioSAP);
					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.mostrarLinkSeccion();
				} else if (detalle === "escenarioC2") {
					this.idEscenarioSAP = "2";
					this.idSeccionSAP = "2";
					model.setProperty("/idEscenarioSAP", this.idEscenarioSAP);
					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.mostrarLinkSeccion();
				} else if (detalle === "escenarioC3") {
					this.idEscenarioSAP = "3";
					this.idSeccionSAP = "2";
					model.setProperty("/idEscenarioSAP", this.idEscenarioSAP);
					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.mostrarLinkSeccion();					
				} else if (detalle === "detailEditarAtrapado") {
					console.log("detalle");
					if (this.idSeccionSAP === "2") {
						this.getView().byId("idToolbarLoteMtech2").setVisible(true);
						this.getView().byId("idColumnLoteMtech2").setVisible(true);
					} else {
						this.getView().byId("idToolbarLoteMtech2").setVisible(false);
						this.getView().byId("idColumnLoteMtech2").setVisible(false);
					}
					this.getView().byId("DTPATR32").setDateValue(new Date());
					this.getView().byId("DTPATR42").setDateValue(new Date());
					this.getView().byId("idTablaAtrapadoGranja2").clearSelection();
					this.getView().byId("idTableAtrapadoAgregar2").clearSelection();
					this.getView().byId("idAgregarAtrapado2").setEnabled(false);
					this.getView().byId("idComboLoteMtech2").setEnabled(false);
					this.getView().byId("idPesoReferencialCerdo2").setEnabled(false);
					this.getView().byId("idGuardarAtrado2").setVisible(true);
					this.getView().byId("idTitleEditAtr01").setText("Editar");
					this.getView().byId("idTitleEditAtrLink").setCurrentLocationText("Editar");
					this.getView().byId("idToolbarAtr01").setVisible(true);
					this.getView().byId("idToolbarAtr02").setVisible(true);
					this.getView().byId("idToolbarAtr03").setVisible(true);
					this.getView().byId("idToolbarAtr04").setVisible(true);

					this.getView().byId("idColumnBtnEliminarAtr01").setVisible(true);
					this.getView().byId("idToolbarAtr05").setVisible(true);
					this.getView().byId("idToolbarCorral2").setVisible(true);
					this.getView().byId("idToolbarAtrapadoCer2").setVisible(true);
					this.getView().byId("idToolbarAtrapado012").setVisible(true);
					this.getView().byId("idToolbarAtrapado022").setVisible(true);
					this.getView().byId("idToolbarAtrapado032").setVisible(true);
					this.getView().byId("idColumnElimDetAtr").setVisible(true);

					if (this.idSeccionSAP === "2") {
						if (this.idEscenarioSAP === "2") {
							this.getView().byId("idMenuCerdoEdit01").setVisible(false);
							this.getView().byId("idMenuCerdoEdit02").setVisible(true);
						} else if (this.idEscenarioSAP === "8") {
							this.getView().byId("idMenuCerdoEdit01").setVisible(true);
							this.getView().byId("idMenuCerdoEdit02").setVisible(false);
						}
						this.getView().byId("idToolbarAtrapadoCer2").setVisible(true);
						this.getView().byId("idToolbarAtrapado012").setVisible(false);
						this.getView().byId("idToolbarAtrapado022").setVisible(false);
						this.getView().byId("idToolbarAtrapado032").setVisible(false);
						this.getView().byId("idLinkAtrEdit").setText("Embarque");
						//COLUMNAS 
						this.getView().byId("idColumnCorral2").setVisible(false);
						this.getView().byId("idColumnProveedor2").setVisible(false);
						this.getView().byId("idColumnCantCerdo2").setVisible(true);
						this.getView().byId("idColumnPesReferencial2").setVisible(true);
						this.getView().byId("idColumnCantJabMac2").setVisible(false);
						this.getView().byId("idColumnCantJabHem2").setVisible(false);
						this.getView().byId("idColumnPolJabMac2").setVisible(false);
						this.getView().byId("idColumnPolJabHem2").setVisible(false);
						this.getView().byId("idColumnPesPromMac2").setVisible(false);
						this.getView().byId("idColumnPesPromHem2").setVisible(false);
						this.getView().byId("idToolbarCorral2").setVisible(false);

						this.getView().byId("idEditarPanelAtr01").setHeaderText("Editar Embarque en Granja");
						this.getView().byId("idEditarPanelAtr02").setHeaderText("Editar Embarque");
					} else {
						this.getView().byId("idToolbarCorral2").setVisible(true);
						this.getView().byId("idToolbarAtrapadoCer2").setVisible(false);
						this.getView().byId("idToolbarAtrapado012").setVisible(true);
						this.getView().byId("idToolbarAtrapado022").setVisible(true);
						this.getView().byId("idToolbarAtrapado032").setVisible(true);
						this.getView().byId("idLinkAtrEdit").setText("Atrapado");
						//COLUMNAS 

						this.getView().byId("idColumnCantCerdo2").setVisible(false);
						this.getView().byId("idColumnPesReferencial2").setVisible(false);
						this.getView().byId("idColumnCorral2").setVisible(true);
						this.getView().byId("idColumnProveedor2").setVisible(true);
						this.getView().byId("idColumnCantJabMac2").setVisible(true);
						this.getView().byId("idColumnCantJabHem2").setVisible(true);
						this.getView().byId("idColumnPolJabMac2").setVisible(true);
						this.getView().byId("idColumnPolJabHem2").setVisible(true);
						this.getView().byId("idColumnPesPromMac2").setVisible(true);
						this.getView().byId("idColumnPesPromHem2").setVisible(true);
						this.getView().byId("idEditarPanelAtr01").setHeaderText("Editar Atrapado en Granja");
						this.getView().byId("idEditarPanelAtr02").setHeaderText("Editar Atrapado");
					}
					if (this.idSeccionSAP === "1") {
						this.getView().byId("idMenuPolloEdit01").setVisible(false);
						this.getView().byId("idMenuPolloEdit02").setVisible(false);
						this.getView().byId("idMenuPolloEdit03").setVisible(false);
						if (this.idEscenarioSAP === "1") {
							this.getView().byId("idMenuPolloEdit01").setVisible(true);
						} else if (this.idEscenarioSAP === "3") {
							this.getView().byId("idMenuPolloEdit02").setVisible(true);
						} else if (this.idEscenarioSAP === "4") {
							this.getView().byId("idMenuPolloEdit03").setVisible(true);
						}
					}
					model.setProperty("/listTablaAtrapadoAgregado", []);
					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailResumenAtrapado") {
					console.log("detalle");
					this.getView().byId("idColumnPesoReal").setVisible(true);
					if (this.idSeccionSAP === "2") {
						this.getView().byId("idToolbarLoteMtech2").setVisible(true);
						this.getView().byId("idColumnLoteMtech2").setVisible(true);
					} else {
						this.getView().byId("idToolbarLoteMtech2").setVisible(false);
						this.getView().byId("idColumnLoteMtech2").setVisible(false);
					}
					this.getView().byId("DTPATR32").setDateValue(new Date());
					this.getView().byId("DTPATR42").setDateValue(new Date());
					this.getView().byId("idTablaAtrapadoGranja2").clearSelection();
					this.getView().byId("idTableAtrapadoAgregar2").clearSelection();
					this.getView().byId("idAgregarAtrapado2").setEnabled(false);
					this.getView().byId("idPesoReferencialCerdo2").setEnabled(false);
					this.getView().byId("idToolbarLoteMtech2").setVisible(false);
					this.getView().byId("idComboLoteMtech2").setEnabled(false);
					if (this.idSeccionSAP === "2") {
						if (this.idEscenarioSAP === "2") {
							this.getView().byId("idMenuCerdoEdit01").setVisible(false);
							this.getView().byId("idMenuCerdoEdit02").setVisible(true);
						} else if (this.idEscenarioSAP === "8") {
							this.getView().byId("idColumnPesoReal").setVisible(true);
							this.getView().byId("idMenuCerdoEdit01").setVisible(true);
							this.getView().byId("idMenuCerdoEdit02").setVisible(false);
						}
						this.getView().byId("idToolbarAtrapadoCer2").setVisible(true);
						this.getView().byId("idToolbarAtrapado012").setVisible(false);
						this.getView().byId("idToolbarAtrapado022").setVisible(false);
						this.getView().byId("idToolbarAtrapado032").setVisible(false);
						this.getView().byId("idLinkAtrEdit").setText("Embarque");
						//COLUMNAS 
						this.getView().byId("idColumnCorral2").setVisible(false);
						this.getView().byId("idColumnProveedor2").setVisible(false);
						this.getView().byId("idColumnCantCerdo2").setVisible(true);
						this.getView().byId("idColumnPesReferencial2").setVisible(true);
						this.getView().byId("idColumnCantJabMac2").setVisible(false);
						this.getView().byId("idColumnCantJabHem2").setVisible(false);
						this.getView().byId("idColumnPolJabMac2").setVisible(false);
						this.getView().byId("idColumnPolJabHem2").setVisible(false);
						this.getView().byId("idColumnPesPromMac2").setVisible(false);
						this.getView().byId("idColumnPesPromHem2").setVisible(false);
						this.getView().byId("idToolbarCorral2").setVisible(false);

						this.getView().byId("idEditarPanelAtr01").setHeaderText("Resumen Embarque en Granja");
						this.getView().byId("idEditarPanelAtr02").setHeaderText("Resumen Embarque");
					} else if (this.idSeccionSAP === "4") {

						this.getView().byId("idGuardarCapturaAve2").setVisible(false);
						this.getView().byId("idToolbarEditarCaptura01").setVisible(false);
						this.getView().byId("idToolbarEditarCaptura02").setVisible(false);
						this.getView().byId("idToolbarEditarCaptura03").setVisible(false);
						this.getView().byId("idToolbarEditarCaptura04").setVisible(false);
						this.getView().byId("idToolbarEditarCaptura05").setVisible(false);
						this.getView().byId("idToolbarEditarCaptura06").setVisible(false);
						this.getView().byId("idToolbarEditarCaptura07").setVisible(false);
						this.getView().byId("idPanelCaptura01").setHeaderText("Visualizar granjas");
						this.getView().byId("idPanelCaptura02").setHeaderText("Visualizar captura de ave");
						this.getView().byId("idColumnElimDetCap").setVisible(false);
						this.getView().byId("idColumnEliminarGranjaCap").setVisible(false);
						this.getView().byId("idTitleEditAtrLinkCap").setCurrentLocationText("Resumen");
						this.getView().byId("idTitleEditarCaptura").setText("Resumen Captura de aves");

					} else {
						this.getView().byId("idToolbarCorral2").setVisible(true);
						this.getView().byId("idToolbarAtrapadoCer2").setVisible(false);
						this.getView().byId("idToolbarAtrapado012").setVisible(true);
						this.getView().byId("idToolbarAtrapado022").setVisible(true);
						this.getView().byId("idToolbarAtrapado032").setVisible(true);
						this.getView().byId("idLinkAtrEdit").setText("Atrapado");
						//COLUMNAS 

						this.getView().byId("idColumnCantCerdo2").setVisible(false);
						this.getView().byId("idColumnPesReferencial2").setVisible(false);
						this.getView().byId("idColumnCorral2").setVisible(true);
						this.getView().byId("idColumnProveedor2").setVisible(true);
						this.getView().byId("idColumnCantJabMac2").setVisible(true);
						this.getView().byId("idColumnCantJabHem2").setVisible(true);
						this.getView().byId("idColumnPolJabMac2").setVisible(true);
						this.getView().byId("idColumnPolJabHem2").setVisible(true);
						this.getView().byId("idColumnPesPromMac2").setVisible(true);
						this.getView().byId("idColumnPesPromHem2").setVisible(true);
						this.getView().byId("idEditarPanelAtr01").setHeaderText("Resumen Atrapado en Granja");
						this.getView().byId("idEditarPanelAtr02").setHeaderText("Resumen Atrapado");
					}

					this.getView().byId("idGuardarAtrado2").setVisible(false);

					this.getView().byId("idTitleEditAtr01").setText("Resumen");
					this.getView().byId("idTitleEditAtrLink").setCurrentLocationText("Resumen");
					this.getView().byId("idToolbarAtr01").setVisible(false);
					this.getView().byId("idToolbarAtr02").setVisible(false);
					this.getView().byId("idToolbarAtr03").setVisible(false);
					this.getView().byId("idToolbarAtr04").setVisible(false);
					this.getView().byId("idColumnBtnEliminarAtr01").setVisible(false);
					this.getView().byId("idToolbarAtr05").setVisible(false);
					this.getView().byId("idToolbarCorral2").setVisible(false);
					this.getView().byId("idToolbarAtrapadoCer2").setVisible(false);
					this.getView().byId("idToolbarAtrapado012").setVisible(false);
					this.getView().byId("idToolbarAtrapado022").setVisible(false);
					this.getView().byId("idToolbarAtrapado032").setVisible(false);
					this.getView().byId("idColumnElimDetAtr").setVisible(false);
					if (this.idSeccionSAP === "1") {
						this.getView().byId("idMenuPolloEdit01").setVisible(false);
						this.getView().byId("idMenuPolloEdit02").setVisible(false);
						this.getView().byId("idMenuPolloEdit03").setVisible(false);
						if (this.idEscenarioSAP === "1") {
							this.getView().byId("idMenuPolloEdit01").setVisible(true);
						} else if (this.idEscenarioSAP === "3") {
							this.getView().byId("idMenuPolloEdit02").setVisible(true);
						} else if (this.idEscenarioSAP === "4") {
							this.getView().byId("idMenuPolloEdit03").setVisible(true);
						}
					}
					detalle = "detailEditarAtrapado";
					if (this.idSeccionSAP === "4") {
						detalle = "detailEditarCapturaAve";
					}
					model.setProperty("/listTablaAtrapadoAgregado", []);
					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailPesadoPuerto") {
					console.log("detalle");
					if (this.idEscenarioSAP === "7") {
						this.getView().byId("idTituloPesadoPuerto").setText("Listado Pesada en Almacén");
						this.getView().byId("idLinkPesadoPuerto").setText("Pesada en Almacén");
						this.getView().byId("idLinkPesadoPuerto2").setText("Pesada en Almacén");
						this.getView().byId("idTituloLinkPesadaPuerto").setCurrentLocationText("Pesada en Almacén");
					} else if (this.idEscenarioSAP === "9") {
						this.getView().byId("idTituloPesadoPuerto").setText("Listado Pesado en almacén de proveedor");
						this.getView().byId("idLinkPesadoPuerto").setText("Pesado en almacén de proveedor");
						this.getView().byId("idLinkPesadoPuerto2").setText("Pesado en almacén de proveedor");
						this.getView().byId("idTituloLinkPesadaPuerto").setCurrentLocationText("Pesado en almacén de proveedor");
					} else {
						this.getView().byId("idTituloPesadoPuerto").setText("Listado Pesado en Puerto");
						this.getView().byId("idLinkPesadoPuerto").setText("Pesado en Puerto");
						this.getView().byId("idLinkPesadoPuerto2").setText("Pesado en Puerto");
						this.getView().byId("idTituloLinkPesadaPuerto").setCurrentLocationText("Pesado en Puerto");
					}

					this.getView().getModel().setProperty("/listTablaAtrapado", []);
					this.busquedaAtrapado2();
					this.getSplitAppObj().to(this.createId(detalle + ""));

				} else if (detalle === "detailngresoPesadoPuerto") {
					console.log("detalle");
					if (this.idEscenarioSAP === "7") {
						this.getView().byId("idTituloPesadoPuerto").setText("Listado Pesada en Almacén");
						this.getView().byId("idLinkPesadoPuerto").setText("Pesada en Almacén");
						this.getView().byId("idLinkPesadoPuerto2").setText("Pesada en Almacén");
						this.getView().byId("idTituloLinkPesadaPuerto").setCurrentLocationText("Pesada en Almacén");
					} else if (this.idEscenarioSAP === "9") {
						this.getView().byId("idTituloPesadoPuerto").setText("Listado Pesado en almacén de proveedor");
						this.getView().byId("idLinkPesadoPuerto").setText("Pesado en almacén de proveedor");
						this.getView().byId("idLinkPesadoPuerto2").setText("Pesado en almacén de proveedor");
						this.getView().byId("idTituloLinkPesadaPuerto").setCurrentLocationText("Pesado en almacén de proveedor");
					} else {
						this.getView().byId("idTituloPesadoPuerto").setText("Listado Pesado en Puerto");
						this.getView().byId("idLinkPesadoPuerto").setText("Pesado en Puerto");
						this.getView().byId("idLinkPesadoPuerto2").setText("Pesado en Puerto");
						this.getView().byId("idTituloLinkPesadaPuerto").setCurrentLocationText("Pesado en Puerto");
					}
					this.getView().byId("pickerDespachoBusq02").setDateValue(fechaActual);
					this.getView().byId("idComboVehiBusq02").setValue("TODOS");
					this.getView().byId("idComboTransBusq02").setValue("TODOS");
					this.getView().byId("idComboConducBusq03").setValue("TODOS");
					combo1 = "idComboVehiBusq02";
					combo2 = "idComboTransBusq02";
					combo3 = "idComboConducBusq03";
					boton = "idFilterBusq03";
					mensaje = "idFecBusqMensaje02";
					fechaC = "pickerDespachoBusq02";
					tabla = "idTableOIBusq03";
					this.tipoBusOI = "PININU";
					this.busqueda2(combo1, combo2, combo3, boton, mensaje, fechaC, tabla);
					this.getView().byId("idLinkPesada").setVisible(true);
					this.getView().byId("idLinkPesadoPuerto").setVisible(true);
					this.getSplitAppObj().to(this.createId(detalle + ""));
				} else if (detalle === "detailngresoPesadoPuerto2") {
					console.log("detalle");
					// this.getView().byId("pickerDespachoBusq02").setDateValue(fechaActual);
					// this.getView().byId("idComboVehiBusq02").setValue("TODOS");
					// this.getView().byId("idComboTransBusq02").setValue("TODOS");
					// this.getView().byId("idComboConducBusq03").setValue("TODOS");
					// combo1 = "idComboVehiBusq02";
					// combo2 = "idComboTransBusq02";
					// combo3 = "idComboConducBusq03";
					// boton = "idFilterBusq03";
					// mensaje = "idFecBusqMensaje02";
					// fechaC = "pickerDespachoBusq02";
					// tabla = "idTableOIBusq03";
					// this.tipoBusOI = "PININU";
					// this.busqueda2(combo1, combo2, combo3, boton, mensaje, fechaC, tabla);
					var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
					this.ordenIngPes = ordeIngSeleccionado[0];
					this.getView().byId("idLinkPesada").setVisible(true);
					this.getView().byId("idLinkPesadoPuerto").setVisible(true);
					this.getSplitAppObj().to(this.createId("detailngresoPesadoPuerto"));
				} else if (detalle === "detailCrearPesadoPuerto") {
					this.getView().byId("idBloque1").setVisible(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque2").setVisible(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque3").setVisible(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque4").setVisible(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque5").setVisible(false); //MM-20250717-0053-MEJORA
					this.getView().byId("idBloque6").setVisible(false); //MM-20250717-0053-MEJORA
					console.log("detalle");
					if (this.ordenIngPes !== null) { //MM-20250717-0053-MEJORA-QUITAR || this.ordenIngPes === null
						try {
							if (this.idEscenarioSAP === "7") {
								this.obtenerProAlmAlm();
								this.getView().byId("idLinkPesadoPuerto2").setText("Pesada en Almacén");
								this.getView().byId("idPanelCrear5").setHeaderText("Crear Pesado en Almacén");
								this.getView().byId("idTituloCrearPesadoP").setText("Crear pesado en Almacén");

								this.getView().byId("idComboAlmAlm").setVisible(true);
								this.getView().byId("idLabelProAlmAlm").setVisible(true);
								this.getView().byId("idLabelOCAlmAlm").setVisible(false);
								this.getView().byId("idButtonValidar").setVisible(false);
								this.getView().byId("idToolbarValidarOC").setVisible(false);
								this.getView().byId("idPesoPesado6").setVisible(false);
								this.getView().byId("idGuardarPeso5").setEnabled(true);

								this.getView().byId("idUbicacionPesPuerto").setVisible(false);
								this.getView().byId("idComboUbicacion5").setVisible(true);
								this.getView().byId("idComboUbicacion5Men").setVisible(false);

							} else if (this.idEscenarioSAP === "9") {
								this.getView().byId("idComboAlmAlm").setVisible(false);
								this.getView().byId("idLabelProAlmAlm").setVisible(false);
								this.getView().byId("idLabelOCAlmAlm").setVisible(true);
								this.getView().byId("idUbicacionPesPuerto").setVisible(false);
								this.getView().byId("idComboUbicacion5").setVisible(false);
								this.getView().byId("idComboUbicacion5Men").setVisible(true);

								this.getView().byId("idButtonValidar").setVisible(true);
								this.getView().byId("idToolbarValidarOC").setVisible(true);

								this.getView().byId("idGuardarPeso5").setEnabled(false);
								this.getView().byId("idPesoPesado6").setVisible(true);

								this.getView().byId("idLinkPesadoPuerto2").setText("Pesado en almacén de proveedor");
								this.getView().byId("idPanelCrear5").setHeaderText("Crear pesado en almacén de proveedor");
								this.getView().byId("idTituloCrearPesadoP").setText("Crear pesado en almacén de proveedor");
							} else {
								this.getView().byId("idComboAlmAlm").setVisible(false);
								this.getView().byId("idLabelProAlmAlm").setVisible(false);
								this.getView().byId("idLabelOCAlmAlm").setVisible(true);
								this.getView().byId("idUbicacionPesPuerto").setVisible(true);
								this.getView().byId("idComboUbicacion5").setVisible(false);
								this.getView().byId("idComboUbicacion5Men").setVisible(false);

								this.getView().byId("idButtonValidar").setVisible(true);
								this.getView().byId("idToolbarValidarOC").setVisible(true);

								this.getView().byId("idGuardarPeso5").setEnabled(false); //MM-20250717-0053-MEJORA-QUITAR true por false
								this.getView().byId("idPesoPesado6").setVisible(true);

								this.getView().byId("idLinkPesadoPuerto2").setText("Pesado en Puerto");
								this.getView().byId("idPanelCrear5").setHeaderText("Crear Pesado en Puerto");
								this.getView().byId("idTituloCrearPesadoP").setText("Crear pesado en Puerto");

								this.getView().byId("idBloque1").setVisible(true); //MM-20250717-0053-MEJORA
							}
							var vector = [];
							vector.push(this.ordenIngPes);
							model.setProperty("/ordeIngSeleccionado", vector);
							model.setProperty("/listaUbicacionCreacionMen", []);
							this.getView().byId("idComboUbicacion5Men").setValue("");

							this.ordenIngPes = null;
							this.getView().byId("idPesoPesado5").setValue("0.00");
							this.getView().byId("idPesoPesado6").setValue("");
							this.getView().byId("idProductoOC").setValue("");
							this.getView().byId("idProveedorOC").setValue("");
							this.getView().byId("idUbicacionPesPuerto").setValue("");
							this.getView().byId("DTP35").setDateValue(fechaActual);
							this.getView().byId("DTP45").setDateValue(fechaActual);
							this.getView().byId("idComentarioPesaje5").setValue("");
							this.getView().byId("idOrdenIngresoSeleccionado5").getBinding("rows").refresh(true);
							this.getSplitAppObj().to(this.createId(detalle + ""));
							var firstItem = this.getView().byId("idComboUbicacion5").getItems()[0];
							this.getView().byId("idComboUbicacion5").setSelectedItem(firstItem, true);
							var firstItem = this.getView().byId("idComboUbicacion6").getItems()[0];
							this.getView().byId("idComboUbicacion6").setSelectedItem(firstItem, true);
							this.tipoPesada = "INICIOPESADA";
							this.getView().byId("idLinkPesadoPuerto2").setVisible(true);
							this.getSplitAppObj().to(this.createId(detalle + ""));
							this.ubicacioCreacionnselectionChange();
						} catch (err) {
							console.log(err);
						}
					} else {
						var dialogMensaje = new sap.m.Dialog({
							draggable: true,
							resizable: true,
							icon: "sap-icon://insurance-car",
							title: "Orden de Ingreso sin seleccionar",
							content: new sap.m.Text({
								text: "Se requiere seleccionar una orden de ingreso."

							}),
							type: "Message",
							state: "Error",
							beginButton: new sap.m.Button({
								text: "Cerrar",
								press: function () {
									dialogMensaje.close();
								}.bind(this)
							}),
							afterClose: function () {
								dialogMensaje.destroy();
							},
							verticalScrolling: false
						});
						dialogMensaje.open();
					}
				} else if (detalle === "escenarioIn1") {
					this.idEscenarioSAP = "6";
					this.idSeccionSAP = "5";
					model.setProperty("/idEscenarioSAP", this.idEscenarioSAP);
					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.mostrarLinkSeccion();
				} else if (detalle === "escenarioIn2") {
					this.idEscenarioSAP = "7";
					this.idSeccionSAP = "5";
					model.setProperty("/idEscenarioSAP", this.idEscenarioSAP);
					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.mostrarLinkSeccion();
				} else if (detalle === "escenarioIn3") {
					this.idEscenarioSAP = "9";
					this.idSeccionSAP = "5";
					model.setProperty("/idEscenarioSAP", this.idEscenarioSAP);
					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.mostrarLinkSeccion();
				} else if (detalle === "detailEditarPesadoPuerto") {
					console.log(detalle);
					if (this.ordenIngPes !== null) {
						// try {
						// 	if (this.idEscenarioSAP === "7") {
						// 		this.obtenerProAlmAlm("EDITAR");
						// 		this.getView().byId("idLinkPesadoPuerto32").setText("Pesada en Almacén");
						// 		this.getView().byId("idPanelCrear5Edit").setHeaderText("Editar Pesado en Almacén");
						// 		this.getView().byId("idTituloEditarPesadoP").setText("Editar pesado en Almacén");

						// 		this.getView().byId("idComboAlmAlmEdit").setVisible(true);
						// 		this.getView().byId("idLabelProAlmAlmEdit").setVisible(true);
						// 		this.getView().byId("idLabelOCAlmAlmEdit").setVisible(false);
						// 		this.getView().byId("idButtonValidarEdit").setVisible(false);
						// 		this.getView().byId("idToolbarValidarOCEdit").setVisible(false);
						// 		this.getView().byId("idPesoPesado6Edit").setVisible(false);
						// 		this.getView().byId("idGuardarPeso5Edit").setEnabled(true);

						// 			this.getView().byId("idUbicacionPesPuertoEdit").setVisible(false);
						// 			this.getView().byId("idComboUbicacion5Edit").setVisible(true);

						// 	} else {
						// 		this.getView().byId("idComboAlmAlmEdit").setVisible(false);
						// 		this.getView().byId("idLabelProAlmAlmEdit").setVisible(false);
						// 		this.getView().byId("idLabelOCAlmAlmEdit").setVisible(true);
						// 			this.getView().byId("idUbicacionPesPuertoEdit").setVisible(true);
						// 			this.getView().byId("idComboUbicacion5Edit").setVisible(false);

						// 		this.getView().byId("idButtonValidarEdit").setVisible(true);
						// 		this.getView().byId("idToolbarValidarOCEdit").setVisible(true);
						// 		this.getView().byId("idProveedorOCEdit").setValue("");
						// 		this.getView().byId("idProductoOCEdit").setValue("");
						// 		this.getView().byId("idGuardarPeso5Edit").setEnabled(false);
						// 		this.getView().byId("idPesoPesado6Edit").setVisible(true);

						// 		this.getView().byId("idLinkPesadoPuerto32").setText("Pesado en Puerto");
						// 		this.getView().byId("idPanelCrear5Edit").setHeaderText("Editar Pesado en Puerto");
						// 		this.getView().byId("idTituloEditarPesadoP").setText("Editar pesado en Puerto");
						// 	}
						// 	var vector = [];
						// 	vector.push(this.ordenIngPes);
						// 	model.setProperty("/ordeIngSeleccionado", vector);
						// 	this.ordenIngPes = null;
						// 	this.getView().byId("idPesoPesado5Edit").setValue("0.00");
						// 	this.getView().byId("idPesoPesado6Edit").setValue("");
						// 	this.getView().byId("DTP35Edit").setDateValue(fechaActual);
						// 	this.getView().byId("DTP45Edit").setDateValue(fechaActual);
						// 	this.getView().byId("idComentarioPesaje5Edit").setValue("");
						// 	this.getView().byId("idOrdenIngresoSeleccionado5Edit").getBinding("rows").refresh(true);
						// 	var firstItem = this.getView().byId("idComboUbicacion5Edit").getItems()[0];
						// 	this.getView().byId("idComboUbicacion5Edit").setSelectedItem(firstItem, true);
						// 	var firstItem = this.getView().byId("idComboUbicacion6Edit").getItems()[0];
						// 	this.getView().byId("idComboUbicacion6Edit").setSelectedItem(firstItem, true);
						// 	this.tipoPesada = "INICIOPESADA";
						// 	this.getView().byId("idLinkPesadoPuerto32").setVisible(true);
						// 	this.getSplitAppObj().to(this.createId(detalle + ""));
						// 	this.ubicacioCreacionnselectionChange();
						// } catch (err) {
						// 	console.log(err);
						// }
						this.getSplitAppObj().to(this.createId(detalle + ""));
						this.ordenIngPes = null;
					} else {
						var dialogMensaje = new sap.m.Dialog({
							draggable: true,
							resizable: true,
							icon: "sap-icon://insurance-car",
							title: "Orden de Ingreso sin seleccionar",
							content: new sap.m.Text({
								text: "Se requiere seleccionar una orden de ingreso."

							}),
							type: "Message",
							state: "Error",
							beginButton: new sap.m.Button({
								text: "Cerrar",
								press: function () {
									dialogMensaje.close();
								}.bind(this)
							}),
							afterClose: function () {
								dialogMensaje.destroy();
							},
							verticalScrolling: false
						});
						dialogMensaje.open();
					}
				} else if (detalle === "detailTransbordo") {
					model.setProperty("/ordenIngresoOrigen", []);
					model.setProperty("/ordenIngresoDestino", []);
					this.getView().byId("idOrdenTrans2").setValue("");
					this.getView().byId("idOrdenTrans").setValue("");
					this.getView().byId("idOIMensaje2").setText("Orden de ingreso destino sin seleccionar.");
					this.getView().byId("idOIMensaje").setText("Orden de ingreso origen sin seleccionar.");
					this.getView().byId("idOIMensaje").setType("Information");
					this.getView().byId("idOIMensaje2").setType("Information");

					this.getSplitAppObj().to(this.createId(detalle + ""));
					this.validarBotonTransbordo();
				} else {
					this.getSplitAppObj().to(this.createId(detalle + ""));
				}
			},
			destinoSelectionxDefecto: function (evt) {
				var model = this.getView().getModel();
				var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
				try {
					var id = ordeIngSeleccionado[0].ID;
					var texto = "/DEV/sap/bc/zsd_sist_desp/UBIPESINI/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + id + "/" + null + "/" +
						null + "/" + null +
						"/" + null;
					var objeto = this.funcionAjax(texto);
					if (objeto.estado === "Exito") {
						this.getView().byId("idComboDestinoAtr").setSelectedKey(objeto.contenido.ITAB[0].ID_UBI);
						var itemSeleccionado = this.getView().byId("idComboDestinoAtr").getSelectedItem();
						console.log(itemSeleccionado);
						if (!itemSeleccionado) {
							var firstItem = this.getView().byId("idComboDestinoAtr").getItems()[0];
							this.getView().byId("idComboDestinoAtr").setSelectedItem(firstItem, true);
						}
					} else if (objeto.estado === "Error") {
						var firstItem = this.getView().byId("idComboDestinoAtr").getItems()[0];
						this.getView().byId("idComboDestinoAtr").setSelectedItem(firstItem, true);
					} else {
						var firstItem = this.getView().byId("idComboDestinoAtr").getItems()[0];
						this.getView().byId("idComboDestinoAtr").setSelectedItem(firstItem, true);
					}
				} catch (err) {
					var firstItem = this.getView().byId("idComboDestinoAtr").getItems()[0];
					this.getView().byId("idComboDestinoAtr").setSelectedItem(firstItem, true);
				}
			},
			mostrarLinkSeccion: function () {
				var linksPollo = [
					this.getView().byId("idMenuPollo01"),
					this.getView().byId("idMenuPollo02"),
					this.getView().byId("idMenuPollo03"),
					this.getView().byId("idMenuPolloEdit01"),
					this.getView().byId("idMenuPollo04"),
					this.getView().byId("idMenuPollo05"),
					this.getView().byId("idMenuPollo06"),
					// this.getView().byId("idMenuPollo07"),
					this.getView().byId("idMenuPollo08"),
					this.getView().byId("idMenuPolloEdit02"),
					this.getView().byId("idMenuPolloEdit03"),
					this.getView().byId("idMenuPollo09"),
					this.getView().byId("idMenuPollo10"),
					this.getView().byId("idMenuPollo11"),
					this.getView().byId("idMenuPolloFinal")
				];
				var linksCerdo1 = [
					this.getView().byId("idMenuCerdo01"),
					this.getView().byId("idMenuCerdo02"),
					this.getView().byId("idMenuCerdo03"),
					this.getView().byId("idMenuCerdoEdit01"),
					this.getView().byId("idMenuCerdoEdit02"),
					this.getView().byId("idMenuCerdo04"),
					this.getView().byId("idMenuCerdo05"),
					this.getView().byId("idMenuCerdo06"),
					this.getView().byId("idMenuCerdo08"),
					this.getView().byId("idMenuCerdo09"),
					this.getView().byId("idMenuCerdo10"),
					this.getView().byId("idMenuCerdo11"),
					this.getView().byId("idMenuCerdoFinal")

				];

				var linksCerdo2 = [
					this.getView().byId("idMenuCerdo21"),
					this.getView().byId("idMenuCerdo22"),
					this.getView().byId("idMenuCerdo23"),
					this.getView().byId("idMenuCerdo24"),
					this.getView().byId("idMenuCerdo25"),
					this.getView().byId("idMenuCerdo26"),
					this.getView().byId("idMenuCerdo27"),
					this.getView().byId("idMenuCerdo28"),
					this.getView().byId("idMenuCerdo29"),
					this.getView().byId("idMenuCerdo30"),
					this.getView().byId("idMenuCerdoFinal2")
				];
				var linksInsumos = [
					this.getView().byId("idInsumos1"),
					this.getView().byId("idInsumos02"),
					this.getView().byId("idInsumos03"),
					this.getView().byId("idInsumos13"),
					this.getView().byId("idInsumos04"),
					this.getView().byId("idInsumos34")
				];
				var linksInsumos2 = [
					this.getView().byId("idInsumos5"),
					this.getView().byId("idInsumos06"),
					this.getView().byId("idInsumos36"),
					this.getView().byId("idInsumos07"),
					this.getView().byId("idInsumos08"),
					this.getView().byId("idInsumos18")
				];
				var linksInsumos3 = [
					this.getView().byId("idInsumos8"),
					this.getView().byId("idInsumos28"),
					this.getView().byId("idInsumos38"),
					this.getView().byId("idInsumos138"),
					this.getView().byId("idInsumos48"),
					this.getView().byId("idInsumos348")
				];
				var linksInicio = [
					this.getView().byId("idLinkInicio01"),
					this.getView().byId("idLinkInicio02"),
					this.getView().byId("idLinkInicio03"),
					this.getView().byId("idLinkInicioC3"),
					this.getView().byId("idLinkInicio04"),
					this.getView().byId("idLinkInicio05"),
					this.getView().byId("idLinkInicio0G"),
					this.getView().byId("idLinkInicio0P"),
					this.getView().byId("idLinkInicio06"),
					this.getView().byId("idLinkInicio07"),
					this.getView().byId("idLinkInicio08"),
					this.getView().byId("idLinkInicio09"),
					this.getView().byId("idLinkInicio10"),
					this.getView().byId("idLinkInicio11"),
					this.getView().byId("idLinkInicio12"),
					this.getView().byId("idLinkInicio13"),
					this.getView().byId("idLinkInicio33"),
					this.getView().byId("idLinkInicio14"),
					this.getView().byId("idLinkInicio15"),
					this.getView().byId("idLinkInicio16"),
					this.getView().byId("idLinkInicio17"),
					this.getView().byId("idLinkInicio18"),
					this.getView().byId("idLinkInicio19"),
					this.getView().byId("idLinkInicio20"),
					this.getView().byId("idLinkInicio21"),
					this.getView().byId("idLinkInicio22"),
					this.getView().byId("idLinkInicio23"),
					this.getView().byId("idLinkInicio24"),
					this.getView().byId("idLinkInicio25"),
					this.getView().byId("idLinkInicio26"),
					this.getView().byId("idLinkInicio27"),
					this.getView().byId("idLinkInicio78"),
				];
				var linksPavo = [
					this.getView().byId("idMenuPavo01"),
					this.getView().byId("idMenuPavo02"),
					this.getView().byId("idMenuPavo03")
				];
				var linksGallina = [
					this.getView().byId("idMenuGallina01"),
					this.getView().byId("idMenuGallina02"),
					this.getView().byId("idMenuGallina03"),
					this.getView().byId("idMenuGallina04"),
					this.getView().byId("idMenuGallina05"),
					this.getView().byId("idMenuGallina06")
				];
				jQuery.each(linksInsumos, function (i, link) {
					try {
						if (this.idSeccionSAP === "5" && this.idEscenarioSAP === "6") {

							link.setVisible(true);
						} else {
							link.setVisible(false);
						}
					} catch (err) {
						console.log(err);
					}
				}.bind(this));
				jQuery.each(linksInsumos2, function (i, link) {
					try {
						if (this.idSeccionSAP === "5" && this.idEscenarioSAP === "7") {

							link.setVisible(true);
						} else {
							link.setVisible(false);
						}
					} catch (err) {
						console.log(err);
					}
				}.bind(this));
				jQuery.each(linksInsumos3, function (i, link) {
					try {
						if (this.idSeccionSAP === "5" && this.idEscenarioSAP === "9") {

							link.setVisible(true);
						} else {
							link.setVisible(false);
						}
					} catch (err) {
						console.log(err);
					}
				}.bind(this));
				jQuery.each(linksPollo, function (i, link) {
					try {
						if (this.idSeccionSAP === "1") {

							link.setVisible(true);
						} else {
							link.setVisible(false);
						}
					} catch (err) {
						console.log(err);
					}
				}.bind(this));
				jQuery.each(linksGallina, function (i, link) {
					try {
						if (this.idSeccionSAP === "3") {

							link.setVisible(true);
						} else {
							link.setVisible(false);
						}
					} catch (err) {
						console.log(err);
					}
				}.bind(this));
				jQuery.each(linksPavo, function (i, link) {
					try {
						if (this.idSeccionSAP === "4") {

							link.setVisible(true);
						} else {
							link.setVisible(false);
						}
					} catch (err) {
						console.log(err);
					}
				}.bind(this));
				jQuery.each(linksCerdo1, function (i, link) {
					try {
						if (this.idSeccionSAP === "2" && this.idEscenarioSAP === "8") {
							link.setVisible(true);
						} else {
							link.setVisible(false);
						}
					} catch (err) {
						console.log(err);
					}
				}.bind(this));
				jQuery.each(linksCerdo2, function (i, link) {
					try {
						if (this.idSeccionSAP === "2" && this.idEscenarioSAP === "2") {
							link.setVisible(true);
						} else {
							link.setVisible(false);
						}
					} catch (err) {
						console.log(err);
					}
				}.bind(this));
				jQuery.each(linksInicio, function (i, link) {
					try {
						if (this.idSeccionSAP === "1") {
							link.setText("Pollos");
						} else if (this.idSeccionSAP === "2") {
							link.setText("Cerdos");
						} else if (this.idSeccionSAP === "3") {
							link.setText("Gallina");
						} else if (this.idSeccionSAP === "4") {
							link.setText("Pavo");
						} else {
							link.setText("Insumos");
						}
					} catch (err) {
						console.log(err);
					}
				}.bind(this));
				this.mostrarTilesNavegacion();
			},
			mostrarTilesNavegacion: function () {
				var model = this.getView().getModel();
				var tilesValidacionVisible = model.getProperty("/tilesValidacionVisible");
				for (var i = 0; i < tilesValidacionVisible.length; i++) {
					var item = tilesValidacionVisible[i];
					if (item.seccion === this.idSeccionSAP && item.escenario === this.idEscenarioSAP) {
						this.getView().byId(item.componenteID).setVisible(true);
					} else {
						this.getView().byId(item.componenteID).setVisible(false);
					}
				}
			},
			escenarioVisible: function (seccion, escenario) {
				console.log("escenarioVisible");
				if (seccion === this.idSeccionSAP && escenario === this.idEscenarioSAP) {
					console.log(seccion, escenario);
					return true;

				} else {
					return false;
				}

			},
			pesadaVisible: function (valor) {

				if (valor === this.tipoPesada) {
					return true;
				} else {
					return false;
				}
			},

			evtCheckCerrado: function (evt) {
				var sEstadoCheck = this.getView().byId("sidEstCerrado").getSelected();
				if (sEstadoCheck === false) {
					this.getView().byId("sidEstCerrado").setSelected(true);
				} else {
					this.getView().byId("sidEstCerrado").setSelected(false);
				}
				console.log(sEstadoCheck);
				if (this.sCheckCerrado === "true") {

					if (sEstadoCheck === false) {
						this.getView().byId("idGalponJabas").setEnabled(false);
						this.getView().byId("idProductoJabas").setEnabled(false);
						this.getView().byId("DTPATR3J").setEnabled(false);
						this.getView().byId("DTPATR4J").setEnabled(false);
						this.getView().byId("idCantJabaMacho2Crear").setEnabled(false);
						this.getView().byId("idPolloJabaMacho2Crear").setEnabled(false);
						//this.getView().byId("idPesoPromMJ").setEnabled(false);
						this.getView().byId("idcorralJabas").setEnabled(false);
						this.getView().byId("idPesoPromHJ").setEnabled(false);
						this.getView().byId("idSexoJaba").setEnabled(false);
						this.getView().byId("idAgregarJabaDet").setEnabled(false);

					} else {
						this.getView().byId("idGalponJabas").setEnabled(true);
						this.getView().byId("idProductoJabas").setEnabled(true);
						this.getView().byId("DTPATR3J").setEnabled(true);
						this.getView().byId("DTPATR4J").setEnabled(true);
						this.getView().byId("idCantJabaMacho2Crear").setEnabled(true);
						this.getView().byId("idPolloJabaMacho2Crear").setEnabled(true);
						this.getView().byId("idcorralJabas").setEnabled(true);
						//this.getView().byId("idPesoPromMJ").setEnabled(true);
						this.getView().byId("idPesoPromHJ").setEnabled(true);
						this.getView().byId("idSexoJaba").setEnabled(true);
						this.getView().byId("idAgregarJabaDet").setEnabled(true);

					}
				}

			},
			fechaFormato2: function (fecha) { //20230413
				if (fecha !== null && fecha !== undefined && fecha !== "") {
					var ano = fecha.substring(0, 4);
					var mes = fecha.substring(4, 6);
					var dia = fecha.substring(6, 8);
					fecha = dia + "-" + mes + "-" + ano;
					return fecha;
				} else {
					return "00-00-0000";
				}
			},
			fechaFormato: function (fecha) {
				if (fecha !== null && fecha !== undefined && fecha !== "") {
					var ano = fecha.substring(0, 4);
					var mes = fecha.substring(4, 6);
					var dia = fecha.substring(6, 8);
					fecha = dia + "/" + mes + "/" + ano;
					return fecha;
				} else {
					return "00/00/0000";
				}
			},
			horaFormato: function (hora) {
				if (hora !== null && hora !== undefined && hora !== "") {
					var hor = hora.substring(0, 2);
					var min = hora.substring(2, 4);
					hora = hor + ":" + min;
					return hora;
				} else {
					return "00:00";
				}
			},
			evtCheckOI: function (evt) {
				var objeto = evt.getSource().getBindingContext().getObject();
				var seleccionado = evt.getSource().getSelected();
				var model = this.getView().getModel();
				var orden = model.getProperty("/listTablaBusOrdenes");
				for (var i = 0; i < orden.length; i++) {
					if (orden[i].clistTablaOrdenesPosición !== objeto.clistTablaOrdenesPosición) {
						orden[i].seleccionado = false;
					} else {
						if (seleccionado) {
							this.ordenIngPes = orden[i];
						} else {
							this.ordenIngPes = null;
						}
					}
				}
				console.log(this.ordenIngPes);
			},
			btnEditarAtrapado: function (evt) {
				this.productoSelectionChange();
				this.proveedorSelectionChange();
				var model = this.getView().getModel();
				console.log("editar");
				var objeto = evt.getSource().getBindingContext().getObject();
				var llave = {};
				llave = objeto;
				var vector = [];
				vector.push(llave);
				var orgAtrapadoGranja = model.getProperty("/orgAtrapadoGranja");
				model.setProperty("/ordeIngSeleccionado", vector);
				if (this.getView().byId("idComboGranjaAtr2").getItems().length !== 0) {
					var firstItem = this.getView().byId("idComboGranjaAtr2").getItems()[0];
					this.getView().byId("idComboGranjaAtr2").setSelectedItem(firstItem, true);
				}
				if (this.getView().byId("idComboDestinoAtr2").getItems().length !== 0) {
					// if (this.idSeccionSAP === "2") {
					// 	this.destinoSelectionxDefecto();
					// } else {
					var firstItem = this.getView().byId("idComboDestinoAtr2").getItems()[0];
					this.getView().byId("idComboDestinoAtr2").setSelectedItem(firstItem, true);
					// }
				}
				this.getView().byId("DTPGranja12").setDateValue(new Date());
				this.getView().byId("DTPGranjaCap2").setDateValue(new Date());

				// this.getView().byId("idLoteMtechAtrapado").setEnabled(false);
				this.getView().byId("idPesoPromM2").setEnabled(false);
				// this.getView().byId("idCantCerdos").setEnabled(false);
				this.getView().byId("idPesoPromH2").setEnabled(false);
				this.getView().byId("idPolloJabaHembra2").setEnabled(false);
				this.getView().byId("idCantJabaHembra2").setEnabled(false);
				this.getView().byId("idCantJabaMacho2").setEnabled(false);
				this.getView().byId("DTPATR32").setEnabled(false);
				this.getView().byId("DTPATR42").setEnabled(false);
				this.getView().byId("idCantCerdos2").setEnabled(false);
				this.getView().byId("idGalponAtrapado2").setEnabled(false);
				this.getView().byId("idProductoAtrapado2").setEnabled(false);
				this.getView().byId("idPolloJabaMacho2").setEnabled(false);
				this.getView().byId("idCorralAtrapado2").setEnabled(false);
				this.getView().byId("idProveedorJaba22").setEnabled(false);

				this.getView().byId("idProductoAtrapadoC2").setEnabled(false);
				this.getView().byId("idGalponAtrapadoC2").setEnabled(false);
				this.getView().byId("idProveedorJaba2222").setEnabled(false);
				this.getView().byId("idCorralAtrapadoC2").setEnabled(false);
				this.getView().byId("DTPATR3C2").setEnabled(false);
				this.getView().byId("DTPATR4C2").setEnabled(false);
				this.getView().byId("idCantJabaCap2").setEnabled(false);
				this.getView().byId("idPesoPromMCap2").setEnabled(false);
				this.getView().byId("idPolloJabaCap2").setEnabled(false);

				this.getView().byId("idAgregarCaptura2").setEnabled(false);

				var path = evt.getSource().getBindingContext().getPath();
				this.pesadaInicialPath = path;
				//this.getView().setBusy(true);
				this.getView().addStyleClass("sapUiSizeCompact");
				var date = this.getView().byId("pickerIngresoA").getValue();
				var split = date.split("/");
				var dia = split[0];
				var mes = split[1];
				var ano = split[2];
				if (dia.toString().length === 1) {
					dia = "0" + dia;
				}
				if (mes.toString().length === 1) {
					mes = "0" + mes;
				}
				// if (this.idEscenarioSAP === "3") {
				// 	this.subEscenario = 3;
				// }
				var fecha = ano + "" + mes + "" + dia;
				var ID = "CAPAVMO";
				var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + fecha + "/" + objeto.ID +
					"/" + null +
					"/" + null + "/" + null;
				console.log(texto);
				var nuevo = this.funcionAjax(texto);
				console.log("EDITAR ATRAPADO");
				console.log(nuevo);
				if (nuevo.estado === "Exito") {
					var llaveOrdenPeso = {};
					var detalle = nuevo.contenido.ITAB[0].CAPTURA_DET2;
					console.log(detalle);
					var i;
					var vector = [];
					var vectorDet = [];
					var llaveDet = {};
					for (i = 0; i < nuevo.contenido.ITAB[0].CAPTURA_CAB2.length; i++) {
						llaveOrdenPeso = {};
						var fechaingreso = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].FEC_INGRESO.split("-");
						var fechasalida = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].FEC_SALIDA.split("-");
						var horaingreso = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].HOR_INGRESO.split(":");
						var horasalida = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].HOR_SALIDA.split(":");
						llaveOrdenPeso.GRANJA = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI;
						llaveOrdenPeso.GRANJA_TXT = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DES_GRANJA;
						llaveOrdenPeso.PRECINTO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].PRECINTO;
						llaveOrdenPeso.FARMNO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI;
						llaveOrdenPeso.DESTINO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DESTINO;
						llaveOrdenPeso.DESTINO_TXT = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DESTINO + " - " + nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DES_DESTINO;

						llaveOrdenPeso.INGRESO = horaingreso[0] + horaingreso[1] + horaingreso[2] + " - " + fechaingreso[0] + fechaingreso[1] +
							fechaingreso[2];
						llaveOrdenPeso.SALIDA = horasalida[0] + horasalida[1] + horasalida[2] + " - " + fechasalida[0] + fechasalida[1] +
							fechasalida[2];
						llaveOrdenPeso.FEC_INGRESO = fechaingreso[0] + "" + fechaingreso[1] +
							fechaingreso[2];
						llaveOrdenPeso.HORA_INGRESO = horaingreso[0] + "" + horaingreso[1] + horaingreso[2];
						llaveOrdenPeso.FEC_SALIDA = fechasalida[0] + "" + fechasalida[1] +
							fechasalida[2];
						llaveOrdenPeso.HORA_SALIDA = horasalida[0] + "" + horasalida[1] + horasalida[2];
						llaveOrdenPeso.CERRADO = false;
						// 	if (this.idSeccionSAP !== "2") {
						// llaveOrdenPeso.DOCUMENTO = "-";
						// 	}else{
						llaveOrdenPeso.DOCUMENTO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].GUIA;
						// }
						llaveOrdenPeso.POS = i.toString();
						vectorDet = [];
						for (var j = 0; j < detalle.length; j++) {
							if (this.idSeccionSAP !== "2") {
								if (nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI === detalle[j].ID_UBI) {
									llaveDet = {};
									var fechaingresoDet = detalle[j].FEC_INICIO.split("-");
									var fechasalidaDet = detalle[j].FEC_FINAL.split("-");
									var horaingresoDet = detalle[j].HOR_INICIO.split(":");
									var horasalidaDet = detalle[j].HOR_FINAL.split(":");
									llaveDet.PROINICIO = horaingresoDet[0] + horaingresoDet[1] + horaingresoDet[2] + " - " + fechaingresoDet[0] + fechaingresoDet[
										1] +
										fechaingresoDet[2];
									llaveDet.PROINICIOFEC = fechaingresoDet[0] + "" + fechaingresoDet[1] +
										fechaingresoDet[2];
									llaveDet.PROINICIOHOUR = horaingresoDet[0] + "" + horaingresoDet[1] +
										horaingresoDet[2];
									llaveDet.PROFINAL = horasalidaDet[0] + horasalidaDet[1] + horasalidaDet[2] + " - " + fechasalidaDet[0] + fechasalidaDet[1] +
										fechasalidaDet[2];
									llaveDet.PROFINALFEC = fechasalidaDet[0] + "" + fechasalidaDet[1] +
										fechasalidaDet[2];
									llaveDet.PROFINALHOUR = horasalidaDet[0] + "" + horasalidaDet[1] +
										horasalidaDet[2];
									if (this.idSeccionSAP === "2") {
										llaveDet.PESO_REF = detalle[j].PESO_REF;
										llaveDet.CANTCERDO = detalle[j].CANT_ANIMALES;
									} else {
										llaveDet.PESO_REF = "";
										llaveDet.CANTCERDO = "";
									}
									llaveDet.CANTJABMACHO = detalle[j].TOTAL_JABAS_M;
									llaveDet.POLLJABMACHO = detalle[j].UND_JABA_M;
									llaveDet.POLLJABHEMBRA = detalle[j].UND_JABA_H;
									llaveDet.CANTJABHEMBRA = detalle[j].TOTAL_JABAS_H;
									llaveDet.CORRAL = detalle[j].CORRAL;
									llaveDet.PESOPROMMACHO = detalle[j].PESO_PROM_M;
									llaveDet.PESOPROMHEMBRA = detalle[j].PESO_PROM_H;
									llaveDet.GALPON_TXT = detalle[j].GALPON;
									llaveDet.GALPON = detalle[j].GALPON;
									llaveDet.PRODUCTO_TXT = detalle[j].DES_PRODUCTO + " - " + parseInt(detalle[j].MATNR.toString());
									llaveDet.PRODUCTO = detalle[j].MATNR;
									llaveDet.LIFNR_CAP = detalle[j].LIFNR_CAP;
									// var valorId = j + 1;
									// llaveDet.ID = valorId;
									llaveDet.ID = j;
									llaveDet.LOTE = "";
									vectorDet.push(llaveDet);
								}
							} else {
								if (nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI === detalle[j].ID_UBI && nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DESTINO === detalle[j].DESTINO) {
									llaveDet = {};
									var fechaingresoDet = detalle[j].FEC_INICIO.split("-");
									var fechasalidaDet = detalle[j].FEC_FINAL.split("-");
									var horaingresoDet = detalle[j].HOR_INICIO.split(":");
									var horasalidaDet = detalle[j].HOR_FINAL.split(":");
									llaveDet.PROINICIO = horaingresoDet[0] + horaingresoDet[1] + horaingresoDet[2] + " - " + fechaingresoDet[0] + fechaingresoDet[
										1] +
										fechaingresoDet[2];
									llaveDet.PROINICIOFEC = fechaingresoDet[0] + "" + fechaingresoDet[1] +
										fechaingresoDet[2];
									llaveDet.PROINICIOHOUR = horaingresoDet[0] + "" + horaingresoDet[1] +
										horaingresoDet[2];
									llaveDet.PROFINAL = horasalidaDet[0] + horasalidaDet[1] + horasalidaDet[2] + " - " + fechasalidaDet[0] + fechasalidaDet[1] +
										fechasalidaDet[2];
									llaveDet.PROFINALFEC = fechasalidaDet[0] + "" + fechasalidaDet[1] +
										fechasalidaDet[2];
									llaveDet.PROFINALHOUR = horasalidaDet[0] + "" + horasalidaDet[1] +
										horasalidaDet[2];
									if (this.idSeccionSAP === "2") {
										llaveDet.PESO_REF = detalle[j].PESO_REF;
										llaveDet.CANTCERDO = detalle[j].CANT_ANIMALES;
										llaveDet.LOTE = detalle[j].LOTE_MTECH;
									} else {
										llaveDet.PESO_REF = "";
										llaveDet.CANTCERDO = "";
										llaveDet.LOTE = "";
									}
									llaveDet.CANTJABMACHO = detalle[j].TOTAL_JABAS_M;
									llaveDet.POLLJABMACHO = detalle[j].UND_JABA_M;
									llaveDet.POLLJABHEMBRA = detalle[j].UND_JABA_H;
									llaveDet.CANTJABHEMBRA = detalle[j].TOTAL_JABAS_H;
									llaveDet.CORRAL = detalle[j].CORRAL;
									llaveDet.PESOPROMMACHO = detalle[j].PESO_PROM_M;
									llaveDet.PESOPROMHEMBRA = detalle[j].PESO_PROM_H;
									llaveDet.GALPON_TXT = detalle[j].GALPON;
									llaveDet.GALPON = detalle[j].GALPON;

									llaveDet.PRODUCTO_TXT = detalle[j].DES_PRODUCTO + " - " + parseInt(detalle[j].MATNR.toString());
									llaveDet.PRODUCTO = detalle[j].MATNR;
									llaveDet.LIFNR_CAP = detalle[j].LIFNR_CAP;
									// var valorId = j + 1;
									// llaveDet.ID = valorId;
									llaveDet.ID = j;
									vectorDet.push(llaveDet);
								}
							}
						}
						llaveOrdenPeso.DETALLE = vectorDet;
						vector.push(llaveOrdenPeso);
					}
					this.conteoGranja = nuevo.contenido.ITAB[0].CAPTURA_CAB2.length;
					console.log(vector);
					model.setProperty("/orgAtrapadoGranja", vector);
					if (this.idSeccionSAP === "1") {
						this.getView().byId("idMenuPolloEdit01").setVisible(false);
						this.getView().byId("idMenuPolloEdit02").setVisible(false);
						this.getView().byId("idMenuPolloEdit03").setVisible(false);
						if (this.idEscenarioSAP === "1") {
							this.getView().byId("idMenuPolloEdit01").setVisible(true);
						} else if (this.idEscenarioSAP === "3") {
							this.getView().byId("idMenuPolloEdit02").setVisible(true);
						} else if (this.idEscenarioSAP === "4") {
							this.getView().byId("idMenuPolloEdit03").setVisible(true);
						}
					}
					if (this.idSeccionSAP !== "4") {

						this.pressGo("detailEditarAtrapado");
					} else {
						this.getView().byId("idPanelCaptura01").setHeaderText("Editar granjas");
						this.getView().byId("idPanelCaptura02").setHeaderText("Editar captura de ave");
						this.getView().byId("idGuardarCapturaAve2").setVisible(true);
						this.getView().byId("idToolbarEditarCaptura01").setVisible(true);
						this.getView().byId("idToolbarEditarCaptura02").setVisible(true);
						this.getView().byId("idToolbarEditarCaptura03").setVisible(true);
						this.getView().byId("idToolbarEditarCaptura04").setVisible(true);
						this.getView().byId("idToolbarEditarCaptura05").setVisible(true);
						this.getView().byId("idToolbarEditarCaptura06").setVisible(true);
						this.getView().byId("idToolbarEditarCaptura07").setVisible(true);
						this.getView().byId("idColumnElimDetCap").setVisible(true);
						this.getView().byId("idColumnEliminarGranjaCap").setVisible(true);
						this.getView().byId("idTitleEditAtrLinkCap").setCurrentLocationText("Editar");
						this.getView().byId("idTitleEditarCaptura").setText("Editar Captura de aves");
						this.getView().byId("idTablaCapturaGranja2").clearSelection();
						this.evtRowGranja2(0, "editar");
						this.pressGo("detailEditarCapturaAve");
					}

				} else if (nuevo.estado === "Error") {
					this.generarMensajeError2(nuevo);
					sap.m.MessageToast.show("No se pudo realizar la acción del editado.");
				} else {
					this.generarMensajeError2(nuevo);
					sap.m.MessageToast.show("No se pudo realizar la acción del editado.");
				}
			},
			txtFlagForm: function (valor) {
				if (valor !== null && valor !== undefined) {
					if (valor.toString() === "") {
						return false;
					} else {
						return true;
					}
				} else {
					return false;
				}
			},
			btnResumenAtrapado: function (evt) {

				this.proveedorSelectionChange();
				var model = this.getView().getModel();
				console.log("editar");
				var objeto = evt.getSource().getBindingContext().getObject();
				var llave = {};
				llave = objeto;
				var vector = [];
				vector.push(llave);
				var orgAtrapadoGranja = model.getProperty("/orgAtrapadoGranja");
				model.setProperty("/ordeIngSeleccionado", vector);
				if (this.getView().byId("idComboGranjaAtr2").getItems().length !== 0) {
					var firstItem = this.getView().byId("idComboGranjaAtr2").getItems()[0];
					this.getView().byId("idComboGranjaAtr2").setSelectedItem(firstItem, true);
				}
				if (this.getView().byId("idComboDestinoAtr2").getItems().length !== 0) {
					// if (this.idSeccionSAP === "2") {
					// 	this.destinoSelectionxDefecto();
					// } else {
					var firstItem = this.getView().byId("idComboDestinoAtr2").getItems()[0];
					this.getView().byId("idComboDestinoAtr2").setSelectedItem(firstItem, true);
					// }
				}
				this.getView().byId("DTPGranja12").setDateValue(new Date());

				// this.getView().byId("idLoteMtechAtrapado").setEnabled(false);
				this.getView().byId("idPesoPromM2").setEnabled(false);
				// this.getView().byId("idCantCerdos").setEnabled(false);
				this.getView().byId("idPesoPromH2").setEnabled(false);
				this.getView().byId("idPolloJabaHembra2").setEnabled(false);
				this.getView().byId("idCantJabaHembra2").setEnabled(false);
				this.getView().byId("idCantJabaMacho2").setEnabled(false);
				this.getView().byId("DTPATR32").setEnabled(false);
				this.getView().byId("DTPATR42").setEnabled(false);
				this.getView().byId("idCantCerdos2").setEnabled(false);
				this.getView().byId("idGalponAtrapado2").setEnabled(false);
				this.getView().byId("idProductoAtrapado2").setEnabled(false);
				this.getView().byId("idPolloJabaMacho2").setEnabled(false);
				this.getView().byId("idCorralAtrapado2").setEnabled(false);
				this.getView().byId("idProveedorJaba22").setEnabled(false);
				var path = evt.getSource().getBindingContext().getPath();
				this.pesadaInicialPath = path;
				//this.getView().setBusy(true);
				this.getView().addStyleClass("sapUiSizeCompact");
				var date = this.getView().byId("pickerIngresoA").getValue();
				var split = date.split("/");
				var dia = split[0];
				var mes = split[1];
				var ano = split[2];
				if (dia.toString().length === 1) {
					dia = "0" + dia;
				}
				if (mes.toString().length === 1) {
					mes = "0" + mes;
				}
				// if (this.idEscenarioSAP === "3") {
				// 	this.subEscenario = 3;
				// }
				var fecha = ano + "" + mes + "" + dia;
				var ID = "CAPAVMO";
				var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + fecha + "/" + objeto.ID +
					"/" + null +
					"/" + null + "/" + null;
				console.log(texto);
				var nuevo = this.funcionAjax(texto);
				console.log(nuevo);
				if (nuevo.estado === "Exito") {
					var llaveOrdenPeso = {};
					var detalle = nuevo.contenido.ITAB[0].CAPTURA_DET2;
					console.log(detalle);
					var i;
					var vector = [];
					var vectorDet = [];
					var llaveDet = {};
					for (i = 0; i < nuevo.contenido.ITAB[0].CAPTURA_CAB2.length; i++) {
						llaveOrdenPeso = {};
						var fechaingreso = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].FEC_INGRESO.split("-");
						var fechasalida = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].FEC_SALIDA.split("-");
						var horaingreso = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].HOR_INGRESO.split(":");
						var horasalida = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].HOR_SALIDA.split(":");
						llaveOrdenPeso.GRANJA = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI;
						llaveOrdenPeso.GRANJA_TXT = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DES_GRANJA;
						llaveOrdenPeso.PRECINTO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].PRECINTO;
						llaveOrdenPeso.FARMNO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI;
						llaveOrdenPeso.DESTINO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DESTINO;
						llaveOrdenPeso.DESTINO_TXT = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DESTINO + " - " + nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DES_DESTINO;

						llaveOrdenPeso.INGRESO = horaingreso[0] + horaingreso[1] + horaingreso[2] + " - " + fechaingreso[0] + fechaingreso[1] +
							fechaingreso[2];
						llaveOrdenPeso.SALIDA = horasalida[0] + horasalida[1] + horasalida[2] + " - " + fechasalida[0] + fechasalida[1] +
							fechasalida[2];
						llaveOrdenPeso.FEC_INGRESO = fechaingreso[0] + "" + fechaingreso[1] +
							fechaingreso[2];
						llaveOrdenPeso.HORA_INGRESO = horaingreso[0] + "" + horaingreso[1] + horaingreso[2];
						llaveOrdenPeso.FEC_SALIDA = fechasalida[0] + "" + fechasalida[1] +
							fechasalida[2];
						llaveOrdenPeso.HORA_SALIDA = horasalida[0] + "" + horasalida[1] + horasalida[2];
						llaveOrdenPeso.CERRADO = false;
						// 	if (this.idSeccionSAP !== "2") {
						// llaveOrdenPeso.DOCUMENTO = "-";
						// 	}else{
						llaveOrdenPeso.DOCUMENTO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].GUIA;
						// }
						llaveOrdenPeso.POS = i.toString();
						vectorDet = [];
						for (var j = 0; j < detalle.length; j++) {
							if (this.idSeccionSAP !== "2") {
								if (nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI === detalle[j].ID_UBI) {
									llaveDet = {};
									var fechaingresoDet = detalle[j].FEC_INICIO.split("-");
									var fechasalidaDet = detalle[j].FEC_FINAL.split("-");
									var horaingresoDet = detalle[j].HOR_INICIO.split(":");
									var horasalidaDet = detalle[j].HOR_FINAL.split(":");
									llaveDet.PROINICIO = horaingresoDet[0] + horaingresoDet[1] + horaingresoDet[2] + " - " + fechaingresoDet[0] + fechaingresoDet[
										1] +
										fechaingresoDet[2];
									llaveDet.PROINICIOFEC = fechaingresoDet[0] + "" + fechaingresoDet[1] +
										fechaingresoDet[2];
									llaveDet.PROINICIOHOUR = horaingresoDet[0] + "" + horaingresoDet[1] +
										horaingresoDet[2];
									llaveDet.PROFINAL = horasalidaDet[0] + horasalidaDet[1] + horasalidaDet[2] + " - " + fechasalidaDet[0] + fechasalidaDet[1] +
										fechasalidaDet[2];
									llaveDet.PROFINALFEC = fechasalidaDet[0] + "" + fechasalidaDet[1] +
										fechasalidaDet[2];
									llaveDet.PROFINALHOUR = horasalidaDet[0] + "" + horasalidaDet[1] +
										horasalidaDet[2];
									if (this.idSeccionSAP === "2") {
										llaveDet.PESO_REF = detalle[j].PESO_REF;
										llaveDet.CANTCERDO = detalle[j].CANT_ANIMALES;
										llaveDet.LOTE = detalle[j].LOTE_MTECH;
										if (this.idEscenarioSAP === "8") {
											llaveDet.FLAG_PESO_REAL = detalle[j].FLAG_PESO_REAL;
										}
									} else {
										llaveDet.PESO_REF = "";
										llaveDet.CANTCERDO = "";
										llaveDet.LOTE = "";
									}
									llaveDet.CANTJABMACHO = detalle[j].TOTAL_JABAS_M;
									llaveDet.POLLJABMACHO = detalle[j].UND_JABA_M;
									llaveDet.POLLJABHEMBRA = detalle[j].UND_JABA_H;
									llaveDet.CANTJABHEMBRA = detalle[j].TOTAL_JABAS_H;
									llaveDet.CORRAL = detalle[j].CORRAL;

									llaveDet.PESOPROMMACHO = detalle[j].PESO_PROM_M;
									llaveDet.PESOPROMHEMBRA = detalle[j].PESO_PROM_H;
									llaveDet.GALPON_TXT = detalle[j].GALPON;
									llaveDet.GALPON = detalle[j].GALPON;
									llaveDet.PRODUCTO_TXT = detalle[j].DES_PRODUCTO + " - " + parseInt(detalle[j].MATNR.toString());
									llaveDet.PRODUCTO = detalle[j].MATNR;
									llaveDet.LIFNR_CAP = detalle[j].LIFNR_CAP;

									// var valorId = j + 1;
									// llaveDet.ID = valorId;
									llaveDet.ID = detalle[j].CORRELATIVO;
									vectorDet.push(llaveDet);
								}
							} else {
								if (nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI === detalle[j].ID_UBI && nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DESTINO === detalle[j].DESTINO) {
									llaveDet = {};
									var fechaingresoDet = detalle[j].FEC_INICIO.split("-");
									var fechasalidaDet = detalle[j].FEC_FINAL.split("-");
									var horaingresoDet = detalle[j].HOR_INICIO.split(":");
									var horasalidaDet = detalle[j].HOR_FINAL.split(":");
									llaveDet.PROINICIO = horaingresoDet[0] + horaingresoDet[1] + horaingresoDet[2] + " - " + fechaingresoDet[0] + fechaingresoDet[
										1] +
										fechaingresoDet[2];
									llaveDet.PROINICIOFEC = fechaingresoDet[0] + "" + fechaingresoDet[1] +
										fechaingresoDet[2];
									llaveDet.PROINICIOHOUR = horaingresoDet[0] + "" + horaingresoDet[1] +
										horaingresoDet[2];
									llaveDet.PROFINAL = horasalidaDet[0] + horasalidaDet[1] + horasalidaDet[2] + " - " + fechasalidaDet[0] + fechasalidaDet[1] +
										fechasalidaDet[2];
									llaveDet.PROFINALFEC = fechasalidaDet[0] + "" + fechasalidaDet[1] +
										fechasalidaDet[2];
									llaveDet.PROFINALHOUR = horasalidaDet[0] + "" + horasalidaDet[1] +
										horasalidaDet[2];
									if (this.idSeccionSAP === "2") {
										llaveDet.PESO_REF = detalle[j].PESO_REF;
										llaveDet.CANTCERDO = detalle[j].CANT_ANIMALES;
										llaveDet.LOTE = detalle[j].LOTE_MTECH;
										if (this.idEscenarioSAP === "8") {
											llaveDet.FLAG_PESO_REAL = detalle[j].FLAG_PESO_REAL;
										}
									} else {
										llaveDet.PESO_REF = "";
										llaveDet.CANTCERDO = "";
										llaveDet.LOTE = "";
									}
									llaveDet.CANTJABMACHO = detalle[j].TOTAL_JABAS_M;
									llaveDet.POLLJABMACHO = detalle[j].UND_JABA_M;
									llaveDet.POLLJABHEMBRA = detalle[j].UND_JABA_H;
									llaveDet.CANTJABHEMBRA = detalle[j].TOTAL_JABAS_H;
									llaveDet.CORRAL = detalle[j].CORRAL;
									llaveDet.PESOPROMMACHO = detalle[j].PESO_PROM_M;
									llaveDet.PESOPROMHEMBRA = detalle[j].PESO_PROM_H;
									llaveDet.GALPON_TXT = detalle[j].GALPON;
									llaveDet.GALPON = detalle[j].GALPON;
									llaveDet.PRODUCTO_TXT = detalle[j].DES_PRODUCTO + " - " + parseInt(detalle[j].MATNR.toString());
									llaveDet.PRODUCTO = detalle[j].MATNR;
									llaveDet.LIFNR_CAP = detalle[j].LIFNR_CAP;
									// var valorId = j + 1;
									// llaveDet.ID = valorId;
									llaveDet.ID = detalle[j].CORRELATIVO;
									vectorDet.push(llaveDet);
								}
							}
						}
						llaveOrdenPeso.DETALLE = vectorDet;
						vector.push(llaveOrdenPeso);
					}
					this.conteoGranja = nuevo.contenido.ITAB[0].CAPTURA_CAB2.length;
					console.log(vector);
					model.setProperty("/orgAtrapadoGranja", vector);
					this.pressGo("detailResumenAtrapado");
				} else if (nuevo.estado === "Error") {
					this.generarMensajeError2(nuevo);
					sap.m.MessageToast.show("No se pudo realizar la acción del resumen.");
				} else {
					this.generarMensajeError2(nuevo);
					sap.m.MessageToast.show("No se pudo realizar la acción del resumen.");
				}
			},
			btnEditarJabas: function (evt) {
				console.log("btnEditarJabas");
				var model = this.getView().getModel();
				var objeto = evt.getSource().getBindingContext().getObject();
				var llave = {};
				llave = objeto;
				var vector = [];
				vector.push(llave);
				model.setProperty("/ordeIngSeleccionado", vector);
				var listaSexo = model.getProperty("/listaSexo");
				var ID = "PESJAMO";
				var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + objeto.ID + "/" + null +
					"/" + null +
					"/" + null + "/" + null;
				console.log(texto);
				var nuevo = this.funcionAjax(texto);
				console.log(nuevo);
				var vector = [];
				var vectorDet = [];
				var vectorVac = [];
				var vectorPos = [];
				var llave = {};
				var llaveDet = {};
				var llavePos = {};
				var llaveVac = {};
				if (nuevo.estado === "Exito") {
					var fecha01 = new Date();
					this.getView().byId("DTPGranja1Jaba01").setDateValue(fecha01);
					var fecha02 = new Date();
					// this.getView().byId("DTPGranja2Jaba01").setDateValue(fecha02);
					this.getView().byId("idPesoPromJaba01").setValue("0");
					this.granjaSelectionChange();
					this.productoSelectionChange();
					this.proveedorSelectionChange();
					var cabecera = nuevo.contenido.ITAB[0].PESAJEJABA_CAB2;
					var detalle = nuevo.contenido.ITAB[0].PESAJEJABA_DET2;
					var posicion = nuevo.contenido.ITAB[0].PESAJEJABA_POS2;
					if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "2") {
						var jabaVacias = nuevo.contenido.ITAB[0].PESAJEJABA_VAC2;
					} else if (this.idSeccionSAP === "3") {
						var jabaVacias = nuevo.contenido.ITAB[0].PESAJEJABA_VAC2;
					}
					var maximo = 0;
					for (var a = 0; a < cabecera.length; a++) {
						llave = {};
						var calculoPos = a + 1;
						maximo = calculoPos;
						llave.POS = calculoPos.toString();
						llave.ID = cabecera[a].ID;
						llave.GRANJA = cabecera[a].ID_UBI;
						llave.FARMNO = cabecera[a].ID_UBI;
						llave.GRANJA_TXT = cabecera[a].DES_GRANJA;
						llave.DOCUMENTO = cabecera[a].GUIA;
						var fecIngreso = cabecera[a].FEC_INGRESO.split("-");
						llave.FEC_INGRESO = fecIngreso[0] + "" + fecIngreso[1] + fecIngreso[2];
						var fecSalida = cabecera[a].FEC_SALIDA.split("-");
						llave.FEC_SALIDA = fecSalida[0] + "" + fecSalida[1] + fecSalida[2];
						var horIngreso = cabecera[a].HOR_INGRESO.split(":");
						llave.HOR_INGRESO = horIngreso[0] + "" + horIngreso[1] + horIngreso[2];
						var horSalida = cabecera[a].HOR_SALIDA.split(":");
						llave.HOR_SALIDA = horSalida[0] + "" + horSalida[1] + horSalida[2];
						llave.INGRESO = llave.HOR_INGRESO + " - " + llave.FEC_INGRESO;
						llave.SALIDA = llave.HOR_SALIDA + " - " + llave.FEC_SALIDA;
						llave.PRECINTO = cabecera[a].PRECINTO;
						llave.CERRADO = cabecera[a].CERRADO;
						llave.COMENTARIO = cabecera[a].COMENTARIO;
						llave.ERNAM = cabecera[a].ERNAM;
						llave.PESO_PROM = cabecera[a].PESO_ENVASE;
						llave.ERDAT = cabecera[a].ERDAT;
						llave.ERZET = cabecera[a].ERZET;
						llave.AENAM = cabecera[a].AENAM;
						llave.AEDAT = cabecera[a].AEDAT;
						llave.AEZET = cabecera[a].AEZET;
						llave.SERIE_DISPOSITIVO = cabecera[a].SERIE_DISPOSITIVO;
						llave.DES_GRANJA = cabecera[a].DES_GRANJA;
						vectorDet = [];
						for (var b = 0; b < detalle.length; b++) {
							if (cabecera[a].ID_UBI === detalle[b].ID_UBI) {
								llaveDet = {};
								llaveDet.GRANJA = detalle[b].ID_UBI;
								//llaveDet.ID = detalle[b].ID;
								llaveDet.ID = detalle[b].CORRELATIVO;
								llaveDet.GALPON = detalle[b].GALPON;
								llaveDet.CORRELATIVO = detalle[b].CORRELATIVO;
								llaveDet.CORRAL = detalle[b].CORRAL;
								llaveDet.GRANJA_TXT = cabecera[a].DES_GRANJA;
								llaveDet.PRODUCTO = detalle[b].MATNR;
								llaveDet.LOTE = detalle[b].LOTE_MTECH;
								if (this.idSeccionSAP === "3") {
									llaveDet.DESCARTE = detalle[b].DESCARTE;
								} else {
									llaveDet.DESCARTE = "";
								}
								llaveDet.LIFNR_CAP = detalle[b].LIFNR_CAP;
								llaveDet.PROINICIOFEC = detalle[b].FEC_INICIO;
								llaveDet.PROFINALFEC = detalle[b].FEC_FINAL;
								llaveDet.PROINICIOHOUR = detalle[b].HOR_INICIO;
								llaveDet.PROFINALHOUR = detalle[b].HOR_FINAL;
								llaveDet.CANTJABAS = detalle[b].TOTAL_JABAS;
								llaveDet.CANTTOTAL = detalle[b].TOTAL_POLLOS;
								llaveDet.RESTANTE = detalle[b].TOTAL_POLLOS;
								var sCantPesadas = (parseInt(detalle[b].TOTAL_POLLOS.toString()) / parseInt(detalle[b].UND_JABA_P.toString())) / parseInt(
									detalle[b].TOTAL_JABAS.toString());
								var sValEntero = Math.ceil(sCantPesadas);
								llaveDet.CANTPESAJE = sValEntero.toString();
								llaveDet.POLLOJABA = detalle[b].UND_JABA_P;
								llaveDet.SEXO = detalle[b].UND_SEXO;
								var sexo = "";
								for (var s = 0; s < listaSexo.length; s++) {
									if (detalle[b].UND_SEXO === listaSexo[s].cod) {
										sexo = listaSexo[s].des;
									}
								}
								llaveDet.SEXO_TXT = llaveDet.SEXO + " - " + sexo;
								llaveDet.PESOPOLLO = detalle[b].PESO_PROM;
								var productoSinCero = parseInt(llaveDet.PRODUCTO.toString());
								llaveDet.PRODUCTO_TXT = detalle[b].DES_PRODUCTO + " - " + productoSinCero;
								llaveDet.ESTADO = "Completo";
								vectorPos = [];
								var calculoCantJaba = 0;
								for (var c = 0; c < posicion.length; c++) {
									// if(posicion[c].CORRELATIVO === detalle[b].CORRELATIVO){
									if (posicion[c].CORRELATIVO === detalle[b].CORRELATIVO && posicion[c].ID === detalle[b].ID && posicion[c].ID_UBI === detalle[
										b].ID_UBI && posicion[c].GALPON === detalle[b].GALPON && posicion[c].CORRAL === detalle[b].CORRAL && posicion[c].MATNR ===
										detalle[b].MATNR && posicion[c].UND_SEXO === detalle[b].UND_SEXO) {
										llavePos = {};
										llavePos.GRANJA_TXT = cabecera[a].DES_GRANJA;
										llavePos.ID = parseInt(posicion[c].POSI.toString()).toString();
										llavePos.GRANJA = posicion[c].ID_UBI;
										llavePos.GALPON = posicion[c].GALPON;
										llavePos.CORRAL = posicion[c].CORRAL;
										llavePos.PRODUCTO = posicion[c].MATNR;
										llavePos.SEXO = posicion[c].UND_SEXO;
										llavePos.CORRELATIVO = posicion[c].CORRELATIVO;
										llavePos.POS = parseInt(posicion[c].POSI.toString()).toString();
										llavePos.LIFNR_CAP = posicion[c].LIFNR_CAP;
										llavePos.LOTE_MTECH = posicion[c].LOTE_MTECH;
										llavePos.FEC_INICIO = posicion[c].FEC_INICIO;
										llavePos.FEC_FINAL = posicion[c].FEC_FINAL;
										llavePos.IDPES = posicion[c].IDPES;
										llavePos.VALOR = posicion[c].PESAJE;
										//llavePos.TOTALPESADA = posicion[c].AVES_PESADA;
										llavePos.TOTALPESADA = parseInt(posicion[c].UND_JABA_P.toString()) * parseInt(posicion[c].CANT_JABAS.toString());
										llaveDet.RESTANTE = parseInt(llaveDet.RESTANTE.toString()) - llavePos.TOTALPESADA;
										llavePos.JABAS_PESADA = posicion[c].JABAS_PESADA;
										llavePos.PESO_PROM = posicion[c].PESO_PROM;
										llavePos.POLLOJABA = posicion[c].PESO_PROM;
										llavePos.EDITABLE = false;
										llavePos.UND_JABA_P = posicion[c].UND_JABA_P;
										llavePos.CANT_JABAS = posicion[c].CANT_JABAS;
										llavePos.CANTJABA = posicion[c].CANT_JABAS;
										llavePos.CANTJABA2 = posicion[c].CANT_JABAS;
										llavePos.CANTJABA22 = posicion[c].CANT_JABAS;
										// llavePos.RESTANTE = posicion[c].CANT_JABAS;
										calculoCantJaba += parseInt(posicion[c].CANT_JABAS.toString());
										vectorPos.push(llavePos);
									}
								}
								llaveDet.SUMACANTJABA = calculoCantJaba;
								llaveDet.PESAJE = vectorPos;
								vectorDet.push(llaveDet);
							}
						}
						if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "2") {
							vectorVac = [];
							for (var v = 0; v < jabaVacias.length; v++) {
								if (cabecera[a].ID_UBI === jabaVacias[v].ID_UBI) {
									llaveVac = {};
									llaveVac.ID = jabaVacias[v].ID;
									llaveVac.ID_UBI = jabaVacias[v].ID_UBI;
									llaveVac.CORRELATIVO = jabaVacias[v].CORRELATIVO;
									llaveVac.PESO = jabaVacias[v].PESO;
									llaveVac.CANT_JABAS_VAC = jabaVacias[v].CANT_JABAS_VAC;
									vectorVac.push(llaveVac);
								}
							}
							llave.DETALLE_VAC = vectorVac;
						} else if (this.idSeccionSAP === "3") {
							vectorVac = [];
							for (var v = 0; v < jabaVacias.length; v++) {
								if (cabecera[a].ID_UBI === jabaVacias[v].ID_UBI) {
									llaveVac = {};
									llaveVac.ID = jabaVacias[v].ID;
									llaveVac.ID_UBI = jabaVacias[v].ID_UBI;
									llaveVac.CORRELATIVO = jabaVacias[v].CORRELATIVO;
									llaveVac.PESO = jabaVacias[v].PESO;
									llaveVac.CANT_JABAS_VAC = jabaVacias[v].CANT_JABAS_VAC;
									vectorVac.push(llaveVac);
								}
							}
							llave.DETALLE_VAC = vectorVac;
						}
						llave.DETALLE = vectorDet;
						vector.push(llave);
					}
					console.log(vector);
					model.setProperty("/orgJabasGranja", vector);
					this.getView().byId("idTableJabaAgregarJaba01").clearSelection();
					this.getView().byId("idTablaJabaGranjaJaba01").clearSelection();

					this.getView().byId("idAgregarJabaDet01").setEnabled(false);
					model.setProperty("/ordeIngSeleccionadoGranja", []);
					model.setProperty("/listTablaJabaAgregado", []);
					model.setProperty("/listaGalpon", []);
					model.setProperty("/listaLoteMtche", []);
					this.getView().byId("idGalponJabas01").setValue("");
					this.pathJabas = null;
					this.getView().byId("idGalponJabas01").setEnabled(false);
					this.getView().byId("idProductoJabas01").setEnabled(false);
					this.getView().byId("DTPATR3J01").setEnabled(false);
					this.getView().byId("DTPATR4J01").setEnabled(false);
					this.getView().byId("idCantJabaMacho2Crear01").setEnabled(false);
					this.getView().byId("idPolloJabaMacho2Crear01").setEnabled(false);
					this.getView().byId("idcorralJabas01").setEnabled(false);
					this.getView().byId("idPesoPromHJ01").setEnabled(false);
					this.getView().byId("idSexoJaba01").setEnabled(false);
					this.getView().byId("idProveedorJaba01").setEnabled(false);
					this.conteoGranja = maximo++;

					if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "2") {
						this.getView().byId("idToolbarJaba01").setVisible(false);
						this.getView().byId("idToolbarJaba02").setVisible(false);
						this.getView().byId("idToolbarJaba03").setVisible(false);
						this.getView().byId("idColumnEditPesoJab01").setVisible(true);
					} else {
						this.getView().byId("idToolbarJaba01").setVisible(true);
						this.getView().byId("idToolbarJaba02").setVisible(true);
						this.getView().byId("idToolbarJaba03").setVisible(true);
						this.getView().byId("idColumnEditPesoJab01").setVisible(false);
					}

					this.getView().byId("idToolbarJaba04").setVisible(true);
					this.getView().byId("idToolbarJaba05").setVisible(true);
					this.getView().byId("idToolbarJaba06").setVisible(true);
					this.getView().byId("idToolbarJaba07").setVisible(true);
					this.getView().byId("idToolbarJaba08").setVisible(true);
					this.getView().byId("idToolbarJaba09").setVisible(true);
					this.getView().byId("idColumnElimJaba01").setVisible(true);
					this.getView().byId("idColumnEditPesoJab01").setVisible(true);
					this.getView().byId("idColumnEditPesoJab02").setVisible(false);

					this.getView().byId("idColumnElimJaba02").setVisible(true);
					this.getView().byId("idColummnAddPesada01").setVisible(true);
					this.getView().byId("idColummnAddPesada02").setVisible(false);

					this.getView().byId("idGuardarJaba01").setVisible(true);
					this.getView().byId("idTitleEditarJaba").setText("Editar");
					this.getView().byId("idTitleLinkEditarJaba").setCurrentLocationText("Editar");
					this.getView().byId("idJabaPanel03").setHeaderText("Editar Ingreso en Granja");

					this.getView().byId("idLabelDescarteVac01E").setVisible(true);
					this.getView().byId("idLabelDescarteVac02E").setVisible(true);
					this.getView().byId("idLabelDescarteE").setVisible(false);
					this.getView().byId("idCheckBoxDescarteE").setVisible(false);
					if (this.idSeccionSAP !== "3") {
						this.getView().byId("idTextCantTotalColumn").setText("Cant. Total Pollos");
						this.getView().byId("idLabelCantPollEdit").setText("Cantidad Total de pollos");
						this.getView().byId("idLabelJabaPollEdit").setText("Pollos por Jaba");
						this.getView().byId("idColumCorralJabaEdit").setVisible(true);
						this.getView().byId("idColumTipoJabaEdit").setVisible(true);
						this.getView().byId("idLinkInicioJab01").setText("Pollo");
						this.getView().byId("idToolbarJaba08").setVisible(true);
						this.getView().byId("idLinkVentaCrearJab02").setVisible(false);
						this.getView().byId("idLinkVentaCrearJab01").setVisible(true);
						this.getView().byId("idColumnDescarteE").setVisible(false);
					} else {
						this.getView().byId("idTextCantTotalColumn").setText("Cant. Total Gallinas");
						this.getView().byId("idLabelCantPollEdit").setText("Cantidad Total de gallinas");
						this.getView().byId("idLabelJabaPollEdit").setText("Gallinas por Jaba");
						this.getView().byId("idColumCorralJabaEdit").setVisible(false);
						this.getView().byId("idColumTipoJabaEdit").setVisible(false);
						this.getView().byId("idToolbarJaba08").setVisible(false);
						this.getView().byId("idLinkInicioJab01").setText("Gallina");
						this.getView().byId("idLinkVentaCrearJab02").setVisible(true);
						this.getView().byId("idLinkVentaCrearJab01").setVisible(false);
						this.getView().byId("idLabelDescarteE").setVisible(true);
						this.getView().byId("idCheckBoxDescarteE").setVisible(true);
						this.getView().byId("idLabelDescarteVac01E").setVisible(false);
						this.getView().byId("idLabelDescarteVac02E").setVisible(false);
						this.getView().byId("idColumnDescarteE").setVisible(true);
					}
					this.pressGo("detailEditarJaba");
					// PESAJEJABA_CAB2

					// 	for (var a = 0; a < orgJabasGranja.length; a++) {
					// 	for (var d = 0; d < orgJabasGranja[a].DETALLE.length; d++) {
					// 		for (var p = 0; p < detalle.PESAJE.length; p++) {
					// 			llavePos = {};
					// 			llavePos.MANDT = "";
					// 			llavePos.ID = ordeIngSeleccionado[0].ID;
					// 			llavePos.ID_UBI = orgJabasGranja[a].GRANJA;;
					// 			llavePos.GALPON = detalle.GALPON;
					// 			llavePos.MATNR = detalle.PRODUCTO;
					// 			llavePos.UND_SEXO = detalle.SEXO.toString();
					// 			llavePos.LIFNR_CAP = "";
					// 			llavePos.CORRAL = detalle.CORRAL;
					// 			llavePos.LOTE_MTECH = detalle.LOTE;
					// 			llavePos.FEC_INICIO = detalle.PROINICIOFEC;
					// 			llavePos.FEC_FINAL = detalle.PROFINALFEC;
					// 			llavePos.POSI = detalle.PESAJE[p].POS;
					// 			llavePos.PESAJE = detalle.PESAJE[p].VALOR;
					// 			llavePos.CANT_JABAS = detalle.PESAJE[p].CANT_JABAS;
					// 			llavePos.PESO_PROM = detalle.PESAJE[p].PESO_PROM;
					// 			llavePos.UND_JABA_P = detalle.PESAJE[p].UND_JABA_P;
					// 			ZTSD_PES_JAB_POS.push(llavePos);
					// 		}
					// 	}

					// }

					// var llaveOrdenPeso = {};
					// var detalle = nuevo.contenido.ITAB[0].CAPTURA_DET2;
					// console.log(detalle);
					// var i;
					// var vector = [];
					// var vectorDet = [];
					// var llaveDet = {};
					// for (i = 0; i < nuevo.contenido.ITAB[0].CAPTURA_CAB2.length; i++) {
					// 	llaveOrdenPeso = {};
					// 	var fechaingreso = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].FEC_INGRESO.split("-");
					// 	var fechasalida = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].FEC_SALIDA.split("-");
					// 	var horaingreso = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].HOR_INGRESO.split(":");
					// 	var horasalida = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].HOR_SALIDA.split(":");
					// 	llaveOrdenPeso.GRANJA = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI;
					// 	llaveOrdenPeso.GRANJA_TXT = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DES_GRANJA;
					// 	llaveOrdenPeso.PRECINTO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].PRECINTO;
					// 	llaveOrdenPeso.FARMNO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI;
					// 	llaveOrdenPeso.DESTINO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DESTINO;
					// 	llaveOrdenPeso.DESTINO_TXT = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DESTINO + " - " + nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DES_DESTINO;

					// 	llaveOrdenPeso.INGRESO = horaingreso[0] + horaingreso[1] + horaingreso[2] + " - " + fechaingreso[0] + fechaingreso[1] +
					// 		fechaingreso[2];
					// 	llaveOrdenPeso.SALIDA = horasalida[0] + horasalida[1] + horasalida[2] + " - " + fechasalida[0] + fechasalida[1] +
					// 		fechasalida[2];
					// 	llaveOrdenPeso.FEC_INGRESO = fechaingreso[0] + "" + fechaingreso[1] +
					// 		fechaingreso[2];
					// 	llaveOrdenPeso.HORA_INGRESO = horaingreso[0] + "" + horaingreso[1] + horaingreso[2];
					// 	llaveOrdenPeso.FEC_SALIDA = fechasalida[0] + "" + fechasalida[1] +
					// 		fechasalida[2];
					// 	llaveOrdenPeso.HORA_SALIDA = horasalida[0] + "" + horasalida[1] + horasalida[2];
					// 	llaveOrdenPeso.CERRADO = false;
					// 	// 	if (this.idSeccionSAP !== "2") {
					// 	// llaveOrdenPeso.DOCUMENTO = "-";
					// 	// 	}else{
					// 	llaveOrdenPeso.DOCUMENTO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].GUIA;
					// 	// }
					// 	llaveOrdenPeso.POS = i.toString();
					// 	vectorDet = [];
					// 	for (var j = 0; j < detalle.length; j++) {
					// 		if (nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI === detalle[j].ID_UBI) {
					// 			llaveDet = {};
					// 			var fechaingresoDet = detalle[j].FEC_INICIO.split("-");
					// 			var fechasalidaDet = detalle[j].FEC_FINAL.split("-");
					// 			var horaingresoDet = detalle[j].HOR_INICIO.split(":");
					// 			var horasalidaDet = detalle[j].HOR_FINAL.split(":");
					// 			llaveDet.PROINICIO = horaingresoDet[0] + horaingresoDet[1] + horaingresoDet[2] + " - " + fechaingresoDet[0] + fechaingresoDet[
					// 					1] +
					// 				fechaingresoDet[2];
					// 			llaveDet.PROINICIOFEC = fechaingresoDet[0] + "" + fechaingresoDet[1] +
					// 				fechaingresoDet[2];
					// 			llaveDet.PROINICIOHOUR = horaingresoDet[0] + "" + horaingresoDet[1] +
					// 				horaingresoDet[2];
					// 			llaveDet.PROFINAL = horasalidaDet[0] + horasalidaDet[1] + horasalidaDet[2] + " - " + fechasalidaDet[0] + fechasalidaDet[1] +
					// 				fechasalidaDet[2];
					// 			llaveDet.PROFINALFEC = fechasalidaDet[0] + "" + fechasalidaDet[1] +
					// 				fechasalidaDet[2];
					// 			llaveDet.PROFINALHOUR = horasalidaDet[0] + "" + horasalidaDet[1] +
					// 				horasalidaDet[2];
					// 			if (this.idSeccionSAP === "2") {
					// 				llaveDet.CANTCERDO = detalle[j].CANT_ANIMALES;
					// 			} else {
					// 				llaveDet.CANTCERDO = "";
					// 			}
					// 			llaveDet.CANTJABMACHO = detalle[j].TOTAL_JABAS_M;
					// 			llaveDet.POLLJABMACHO = detalle[j].UND_JABA_M;
					// 			llaveDet.POLLJABHEMBRA = detalle[j].UND_JABA_H;
					// 			llaveDet.CANTJABHEMBRA = detalle[j].TOTAL_JABAS_H;
					// 			llaveDet.CORRAL = detalle[j].CORRAL;
					// 			llaveDet.PESOPROMMACHO = detalle[j].PESO_PROM_M;
					// 			llaveDet.PESOPROMHEMBRA = detalle[j].PESO_PROM_H;
					// 			llaveDet.GALPON_TXT = detalle[j].GALPON;
					// 			llaveDet.GALPON = detalle[j].GALPON;
					// 			llaveDet.PRODUCTO_TXT = detalle[j].DES_PRODUCTO + " - " + detalle[j].MATNR;
					// 			llaveDet.PRODUCTO = detalle[j].MATNR;
					// 			llaveDet.LIFNR_CAP = detalle[j].LIFNR_CAP;
					// 			// var valorId = j + 1;
					// 			// llaveDet.ID = valorId;
					// 			llaveDet.ID = detalle[j].CORRELATIVO;
					// 			vectorDet.push(llaveDet);
					// 		}
					// 	}
					// 	llaveOrdenPeso.DETALLE = vectorDet;
					// 	vector.push(llaveOrdenPeso);
					// }
					// this.conteoGranja = nuevo.contenido.ITAB[0].CAPTURA_CAB2.length;
					// console.log(vector);
					// model.setProperty("/orgAtrapadoGranja", vector);
					// this.pressGo("detailEditarAtrapado");
				} else if (nuevo.estado === "Error") {
					this.generarMensajeError2(nuevo);
					sap.m.MessageToast.show("No se pudo realizar la acción del editado.");
				} else {
					this.generarMensajeError2(nuevo);
					sap.m.MessageToast.show("No se pudo realizar la acción del editado.");
				}
			},
			btnResumenJabas: function (evt) {
				var model = this.getView().getModel();
				var objeto = evt.getSource().getBindingContext().getObject();
				var llave = {};
				llave = objeto;
				var vector = [];
				vector.push(llave);
				model.setProperty("/ordeIngSeleccionado", vector);
				var listaSexo = model.getProperty("/listaSexo");
				var ID = "PESJAMO";
				var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + objeto.ID + "/" + null +
					"/" + null +
					"/" + null + "/" + null;
				console.log(texto);
				var nuevo = this.funcionAjax(texto);
				console.log(nuevo);
				var vector = [];
				var vectorDet = [];
				var vectorPos = [];
				var vectorVac = [];
				var llaveVac = {};
				var llave = {};
				var llaveDet = {};
				var llavePos = {};
				if (nuevo.estado === "Exito") {

					var fecha01 = new Date();
					this.getView().byId("DTPGranja1Jaba01").setDateValue(fecha01);
					var fecha02 = new Date();
					// this.getView().byId("DTPGranja2Jaba01").setDateValue(fecha02);
					this.getView().byId("idPesoPromJaba01").setValue("0");
					this.granjaSelectionChange();
					this.productoSelectionChange();
					this.proveedorSelectionChange();
					var cabecera = nuevo.contenido.ITAB[0].PESAJEJABA_CAB2;
					var detalle = nuevo.contenido.ITAB[0].PESAJEJABA_DET2;
					var posicion = nuevo.contenido.ITAB[0].PESAJEJABA_POS2;
					if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "2") {
						var jabaVacias = nuevo.contenido.ITAB[0].PESAJEJABA_VAC2;
					} else if (this.idSeccionSAP === "3") {
						var jabaVacias = nuevo.contenido.ITAB[0].PESAJEJABA_VAC2;
					}
					var maximo = 0;
					for (var a = 0; a < cabecera.length; a++) {
						llave = {};
						var calculoPos = a + 1;
						maximo = calculoPos;
						llave.POS = calculoPos.toString();
						llave.ID = cabecera[a].ID;
						llave.GRANJA = cabecera[a].ID_UBI;
						llave.FARMNO = cabecera[a].ID_UBI;
						llave.GRANJA_TXT = cabecera[a].DES_GRANJA;
						llave.DOCUMENTO = cabecera[a].GUIA;
						var fecIngreso = cabecera[a].FEC_INGRESO.split("-");
						llave.FEC_INGRESO = fecIngreso[0] + "" + fecIngreso[1] + fecIngreso[2];
						var fecSalida = cabecera[a].FEC_SALIDA.split("-");
						llave.FEC_SALIDA = fecSalida[0] + "" + fecSalida[1] + fecSalida[2];
						var horIngreso = cabecera[a].HOR_INGRESO.split(":");
						llave.HOR_INGRESO = horIngreso[0] + "" + horIngreso[1] + horIngreso[2];
						var horSalida = cabecera[a].HOR_SALIDA.split(":");
						llave.HOR_SALIDA = horSalida[0] + "" + horSalida[1] + horSalida[2];
						llave.INGRESO = llave.HOR_INGRESO + " - " + llave.FEC_INGRESO;
						llave.SALIDA = llave.HOR_SALIDA + " - " + llave.FEC_SALIDA;
						llave.PRECINTO = cabecera[a].PRECINTO;
						llave.CERRADO = cabecera[a].CERRADO;
						llave.COMENTARIO = cabecera[a].COMENTARIO;
						llave.ERNAM = cabecera[a].ERNAM;
						llave.PESO_PROM = cabecera[a].PESO_ENVASE;
						llave.ERDAT = cabecera[a].ERDAT;
						llave.ERZET = cabecera[a].ERZET;
						llave.AENAM = cabecera[a].AENAM;
						llave.AEDAT = cabecera[a].AEDAT;
						llave.AEZET = cabecera[a].AEZET;
						llave.SERIE_DISPOSITIVO = cabecera[a].SERIE_DISPOSITIVO;
						llave.DES_GRANJA = cabecera[a].DES_GRANJA;
						vectorDet = [];
						for (var b = 0; b < detalle.length; b++) {
							if (cabecera[a].ID_UBI === detalle[b].ID_UBI) {
								llaveDet = {};
								llaveDet.GRANJA = detalle[b].ID_UBI;
								//llaveDet.ID = detalle[b].ID;
								llaveDet.ID = detalle[b].CORRELATIVO;
								llaveDet.GALPON = detalle[b].GALPON;
								llaveDet.CORRELATIVO = detalle[b].CORRELATIVO;
								llaveDet.CORRAL = detalle[b].CORRAL;
								llaveDet.GRANJA_TXT = cabecera[a].DES_GRANJA;
								llaveDet.PRODUCTO = detalle[b].MATNR;
								llaveDet.LOTE = detalle[b].LOTE_MTECH;
								llaveDet.LIFNR_CAP = detalle[b].LIFNR_CAP;
								llaveDet.PROINICIOFEC = detalle[b].FEC_INICIO;
								llaveDet.PROFINALFEC = detalle[b].FEC_FINAL;
								llaveDet.PROINICIOHOUR = detalle[b].HOR_INICIO;
								llaveDet.PROFINALHOUR = detalle[b].HOR_FINAL;
								if (this.idSeccionSAP === "3") {
									llaveDet.DESCARTE = detalle[b].DESCARTE;
								} else {
									llaveDet.DESCARTE = "";
								}
								llaveDet.CANTJABAS = detalle[b].TOTAL_JABAS;
								llaveDet.CANTTOTAL = detalle[b].TOTAL_POLLOS;
								llaveDet.RESTANTE = detalle[b].TOTAL_POLLOS;
								var sCantPesadas = (parseInt(detalle[b].TOTAL_POLLOS.toString()) / parseInt(detalle[b].UND_JABA_P.toString())) / parseInt(
									detalle[b].TOTAL_JABAS.toString());
								var sValEntero = Math.ceil(sCantPesadas);
								llaveDet.CANTPESAJE = sValEntero.toString();
								llaveDet.POLLOJABA = detalle[b].UND_JABA_P;
								llaveDet.SEXO = detalle[b].UND_SEXO;
								var sexo = "";
								for (var s = 0; s < listaSexo.length; s++) {
									if (detalle[b].UND_SEXO === listaSexo[s].cod) {
										sexo = listaSexo[s].des;
									}
								}
								llaveDet.SEXO_TXT = llaveDet.SEXO + " - " + sexo;
								llaveDet.PESOPOLLO = detalle[b].PESO_PROM;
								var productoSinCero = parseInt(llaveDet.PRODUCTO.toString());
								llaveDet.PRODUCTO_TXT = detalle[b].DES_PRODUCTO + " - " + productoSinCero;
								llaveDet.ESTADO = "Completo";
								vectorPos = [];
								var calculoCantJaba = 0;
								for (var c = 0; c < posicion.length; c++) {
									// if(posicion[c].CORRELATIVO === detalle[b].CORRELATIVO){
									if (posicion[c].CORRELATIVO === detalle[b].CORRELATIVO && posicion[c].ID === detalle[b].ID && posicion[c].ID_UBI === detalle[
										b].ID_UBI && posicion[c].GALPON === detalle[b].GALPON && posicion[c].CORRAL === detalle[b].CORRAL && posicion[c].MATNR ===
										detalle[b].MATNR && posicion[c].UND_SEXO === detalle[b].UND_SEXO) {
										llavePos = {};
										llavePos.GRANJA_TXT = cabecera[a].DES_GRANJA;
										llavePos.ID = parseInt(posicion[c].POSI.toString()).toString();
										llavePos.GRANJA = posicion[c].ID_UBI;
										llavePos.GALPON = posicion[c].GALPON;
										llavePos.CORRAL = posicion[c].CORRAL;
										llavePos.PRODUCTO = posicion[c].MATNR;
										llavePos.SEXO = posicion[c].UND_SEXO;
										llavePos.CORRELATIVO = posicion[c].CORRELATIVO;
										llavePos.POS = parseInt(posicion[c].POSI.toString()).toString();
										llavePos.LIFNR_CAP = posicion[c].LIFNR_CAP;
										llavePos.LOTE_MTECH = posicion[c].LOTE_MTECH;
										llavePos.FEC_INICIO = posicion[c].FEC_INICIO;
										llavePos.FEC_FINAL = posicion[c].FEC_FINAL;
										llavePos.IDPES = posicion[c].IDPES;
										llavePos.VALOR = posicion[c].PESAJE;
										//llavePos.TOTALPESADA = posicion[c].AVES_PESADA;
										llavePos.TOTALPESADA = parseInt(posicion[c].UND_JABA_P.toString()) * parseInt(posicion[c].CANT_JABAS.toString());
										llaveDet.RESTANTE = parseInt(llaveDet.RESTANTE.toString()) - llavePos.TOTALPESADA;
										llavePos.JABAS_PESADA = posicion[c].JABAS_PESADA;
										llavePos.PESO_PROM = posicion[c].PESO_PROM;
										llavePos.POLLOJABA = posicion[c].PESO_PROM;
										llavePos.EDITABLE = false;
										llavePos.UND_JABA_P = posicion[c].UND_JABA_P;
										llavePos.CANT_JABAS = posicion[c].CANT_JABAS;
										llavePos.CANTJABA = posicion[c].CANT_JABAS;
										llavePos.CANTJABA2 = posicion[c].CANT_JABAS;
										llavePos.CANTJABA22 = posicion[c].CANT_JABAS;
										// llavePos.RESTANTE = posicion[c].CANT_JABAS;
										calculoCantJaba += parseInt(posicion[c].CANT_JABAS.toString());
										vectorPos.push(llavePos);
									}
								}
								llaveDet.SUMACANTJABA = calculoCantJaba;
								llaveDet.PESAJE = vectorPos;
								vectorDet.push(llaveDet);
							}
						}
						if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "2") {
							vectorVac = [];
							for (var v = 0; v < jabaVacias.length; v++) {
								if (cabecera[a].ID_UBI === jabaVacias[v].ID_UBI) {
									llaveVac = {};
									llaveVac.ID = jabaVacias[v].ID;
									llaveVac.ID_UBI = jabaVacias[v].ID_UBI;
									llaveVac.CORRELATIVO = jabaVacias[v].CORRELATIVO;
									llaveVac.PESO = jabaVacias[v].PESO;
									llaveVac.CANT_JABAS_VAC = jabaVacias[v].CANT_JABAS_VAC;
									vectorVac.push(llaveVac);
								}
							}
							llave.DETALLE_VAC = vectorVac;
						} else if (this.idSeccionSAP === "3") {
							vectorVac = [];
							for (var v = 0; v < jabaVacias.length; v++) {
								if (cabecera[a].ID_UBI === jabaVacias[v].ID_UBI) {
									llaveVac = {};
									llaveVac.ID = jabaVacias[v].ID;
									llaveVac.ID_UBI = jabaVacias[v].ID_UBI;
									llaveVac.CORRELATIVO = jabaVacias[v].CORRELATIVO;
									llaveVac.PESO = jabaVacias[v].PESO;
									llaveVac.CANT_JABAS_VAC = jabaVacias[v].CANT_JABAS_VAC;
									vectorVac.push(llaveVac);
								}
							}
							llave.DETALLE_VAC = vectorVac;
						}
						llave.DETALLE = vectorDet;
						vector.push(llave);
					}
					console.log(vector);
					model.setProperty("/orgJabasGranja", vector);
					this.getView().byId("idTableJabaAgregarJaba01").clearSelection();
					this.getView().byId("idTablaJabaGranjaJaba01").clearSelection();

					this.getView().byId("idAgregarJabaDet01").setEnabled(false);
					model.setProperty("/ordeIngSeleccionadoGranja", []);
					model.setProperty("/listTablaJabaAgregado", []);
					model.setProperty("/listaGalpon", []);
					model.setProperty("/listaLoteMtche", []);
					this.getView().byId("idGalponJabas01").setValue("");
					this.pathJabas = null;
					this.getView().byId("idGalponJabas01").setEnabled(false);
					this.getView().byId("idProductoJabas01").setEnabled(false);
					this.getView().byId("DTPATR3J01").setEnabled(false);
					this.getView().byId("DTPATR4J01").setEnabled(false);
					this.getView().byId("idCantJabaMacho2Crear01").setEnabled(false);
					this.getView().byId("idPolloJabaMacho2Crear01").setEnabled(false);
					this.getView().byId("idcorralJabas01").setEnabled(false);
					this.getView().byId("idPesoPromHJ01").setEnabled(false);
					this.getView().byId("idSexoJaba01").setEnabled(false);
					this.getView().byId("idProveedorJaba01").setEnabled(false);
					this.conteoGranja = maximo++;

					this.getView().byId("idToolbarJaba01").setVisible(false);
					this.getView().byId("idToolbarJaba02").setVisible(false);
					this.getView().byId("idToolbarJaba03").setVisible(false);
					this.getView().byId("idToolbarJaba04").setVisible(false);
					this.getView().byId("idToolbarJaba05").setVisible(false);
					this.getView().byId("idToolbarJaba06").setVisible(false);
					this.getView().byId("idToolbarJaba07").setVisible(false);
					this.getView().byId("idToolbarJaba08").setVisible(false);
					this.getView().byId("idToolbarJaba09").setVisible(false);
					this.getView().byId("idColumnElimJaba01").setVisible(false);
					this.getView().byId("idColumnEditPesoJab01").setVisible(false);
					this.getView().byId("idColumnEditPesoJab02").setVisible(true);

					this.getView().byId("idColumnElimJaba02").setVisible(false);
					this.getView().byId("idColummnAddPesada01").setVisible(false);
					this.getView().byId("idColummnAddPesada02").setVisible(true);
					this.getView().byId("idGuardarJaba01").setVisible(false);
					this.getView().byId("idTitleEditarJaba").setText("Resumen");
					this.getView().byId("idTitleLinkEditarJaba").setCurrentLocationText("Resumen");
					this.getView().byId("idJabaPanel03").setHeaderText("Resumen Ingreso en Granja");

					this.getView().byId("idLabelDescarteVac01E").setVisible(false);
					this.getView().byId("idLabelDescarteVac02E").setVisible(false);
					this.getView().byId("idLabelDescarteE").setVisible(false);
					this.getView().byId("idCheckBoxDescarteE").setVisible(false);
					if (this.idSeccionSAP !== "3") {
						this.getView().byId("idTextCantTotalColumn").setText("Cant. Total Pollos");
						this.getView().byId("idLabelCantPollEdit").setText("Cantidad Total de pollos");
						this.getView().byId("idLabelJabaPollEdit").setText("Pollos por Jaba");
						this.getView().byId("idColumCorralJabaEdit").setVisible(true);
						this.getView().byId("idColumTipoJabaEdit").setVisible(true);
						this.getView().byId("idLinkInicioJab01").setText("Pollo");
						this.getView().byId("idToolbarJaba08").setVisible(true);
						this.getView().byId("idLinkVentaCrearJab02").setVisible(false);
						this.getView().byId("idLinkVentaCrearJab01").setVisible(true);
						this.getView().byId("idColumnDescarteE").setVisible(false);
					} else {
						this.getView().byId("idTextCantTotalColumn").setText("Cant. Total Gallinas");
						this.getView().byId("idLabelCantPollEdit").setText("Cantidad Total de gallinas");
						this.getView().byId("idLabelJabaPollEdit").setText("Gallinas por Jaba");
						this.getView().byId("idColumCorralJabaEdit").setVisible(false);
						this.getView().byId("idColumTipoJabaEdit").setVisible(false);
						this.getView().byId("idToolbarJaba08").setVisible(false);
						this.getView().byId("idLinkInicioJab01").setText("Gallina");
						this.getView().byId("idLinkVentaCrearJab02").setVisible(true);
						this.getView().byId("idLinkVentaCrearJab01").setVisible(false);
						this.getView().byId("idColumnDescarteE").setVisible(true);
					}
					this.pressGo("detailEditarJaba");
					// PESAJEJABA_CAB2

					// 	for (var a = 0; a < orgJabasGranja.length; a++) {
					// 	for (var d = 0; d < orgJabasGranja[a].DETALLE.length; d++) {
					// 		for (var p = 0; p < detalle.PESAJE.length; p++) {
					// 			llavePos = {};
					// 			llavePos.MANDT = "";
					// 			llavePos.ID = ordeIngSeleccionado[0].ID;
					// 			llavePos.ID_UBI = orgJabasGranja[a].GRANJA;;
					// 			llavePos.GALPON = detalle.GALPON;
					// 			llavePos.MATNR = detalle.PRODUCTO;
					// 			llavePos.UND_SEXO = detalle.SEXO.toString();
					// 			llavePos.LIFNR_CAP = "";
					// 			llavePos.CORRAL = detalle.CORRAL;
					// 			llavePos.LOTE_MTECH = detalle.LOTE;
					// 			llavePos.FEC_INICIO = detalle.PROINICIOFEC;
					// 			llavePos.FEC_FINAL = detalle.PROFINALFEC;
					// 			llavePos.POSI = detalle.PESAJE[p].POS;
					// 			llavePos.PESAJE = detalle.PESAJE[p].VALOR;
					// 			llavePos.CANT_JABAS = detalle.PESAJE[p].CANT_JABAS;
					// 			llavePos.PESO_PROM = detalle.PESAJE[p].PESO_PROM;
					// 			llavePos.UND_JABA_P = detalle.PESAJE[p].UND_JABA_P;
					// 			ZTSD_PES_JAB_POS.push(llavePos);
					// 		}
					// 	}

					// }

					// var llaveOrdenPeso = {};
					// var detalle = nuevo.contenido.ITAB[0].CAPTURA_DET2;
					// console.log(detalle);
					// var i;
					// var vector = [];
					// var vectorDet = [];
					// var llaveDet = {};
					// for (i = 0; i < nuevo.contenido.ITAB[0].CAPTURA_CAB2.length; i++) {
					// 	llaveOrdenPeso = {};
					// 	var fechaingreso = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].FEC_INGRESO.split("-");
					// 	var fechasalida = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].FEC_SALIDA.split("-");
					// 	var horaingreso = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].HOR_INGRESO.split(":");
					// 	var horasalida = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].HOR_SALIDA.split(":");
					// 	llaveOrdenPeso.GRANJA = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI;
					// 	llaveOrdenPeso.GRANJA_TXT = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DES_GRANJA;
					// 	llaveOrdenPeso.PRECINTO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].PRECINTO;
					// 	llaveOrdenPeso.FARMNO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI;
					// 	llaveOrdenPeso.DESTINO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DESTINO;
					// 	llaveOrdenPeso.DESTINO_TXT = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DESTINO + " - " + nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].DES_DESTINO;

					// 	llaveOrdenPeso.INGRESO = horaingreso[0] + horaingreso[1] + horaingreso[2] + " - " + fechaingreso[0] + fechaingreso[1] +
					// 		fechaingreso[2];
					// 	llaveOrdenPeso.SALIDA = horasalida[0] + horasalida[1] + horasalida[2] + " - " + fechasalida[0] + fechasalida[1] +
					// 		fechasalida[2];
					// 	llaveOrdenPeso.FEC_INGRESO = fechaingreso[0] + "" + fechaingreso[1] +
					// 		fechaingreso[2];
					// 	llaveOrdenPeso.HORA_INGRESO = horaingreso[0] + "" + horaingreso[1] + horaingreso[2];
					// 	llaveOrdenPeso.FEC_SALIDA = fechasalida[0] + "" + fechasalida[1] +
					// 		fechasalida[2];
					// 	llaveOrdenPeso.HORA_SALIDA = horasalida[0] + "" + horasalida[1] + horasalida[2];
					// 	llaveOrdenPeso.CERRADO = false;
					// 	// 	if (this.idSeccionSAP !== "2") {
					// 	// llaveOrdenPeso.DOCUMENTO = "-";
					// 	// 	}else{
					// 	llaveOrdenPeso.DOCUMENTO = nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].GUIA;
					// 	// }
					// 	llaveOrdenPeso.POS = i.toString();
					// 	vectorDet = [];
					// 	for (var j = 0; j < detalle.length; j++) {
					// 		if (nuevo.contenido.ITAB[0].CAPTURA_CAB2[i].ID_UBI === detalle[j].ID_UBI) {
					// 			llaveDet = {};
					// 			var fechaingresoDet = detalle[j].FEC_INICIO.split("-");
					// 			var fechasalidaDet = detalle[j].FEC_FINAL.split("-");
					// 			var horaingresoDet = detalle[j].HOR_INICIO.split(":");
					// 			var horasalidaDet = detalle[j].HOR_FINAL.split(":");
					// 			llaveDet.PROINICIO = horaingresoDet[0] + horaingresoDet[1] + horaingresoDet[2] + " - " + fechaingresoDet[0] + fechaingresoDet[
					// 					1] +
					// 				fechaingresoDet[2];
					// 			llaveDet.PROINICIOFEC = fechaingresoDet[0] + "" + fechaingresoDet[1] +
					// 				fechaingresoDet[2];
					// 			llaveDet.PROINICIOHOUR = horaingresoDet[0] + "" + horaingresoDet[1] +
					// 				horaingresoDet[2];
					// 			llaveDet.PROFINAL = horasalidaDet[0] + horasalidaDet[1] + horasalidaDet[2] + " - " + fechasalidaDet[0] + fechasalidaDet[1] +
					// 				fechasalidaDet[2];
					// 			llaveDet.PROFINALFEC = fechasalidaDet[0] + "" + fechasalidaDet[1] +
					// 				fechasalidaDet[2];
					// 			llaveDet.PROFINALHOUR = horasalidaDet[0] + "" + horasalidaDet[1] +
					// 				horasalidaDet[2];
					// 			if (this.idSeccionSAP === "2") {
					// 				llaveDet.CANTCERDO = detalle[j].CANT_ANIMALES;
					// 			} else {
					// 				llaveDet.CANTCERDO = "";
					// 			}
					// 			llaveDet.CANTJABMACHO = detalle[j].TOTAL_JABAS_M;
					// 			llaveDet.POLLJABMACHO = detalle[j].UND_JABA_M;
					// 			llaveDet.POLLJABHEMBRA = detalle[j].UND_JABA_H;
					// 			llaveDet.CANTJABHEMBRA = detalle[j].TOTAL_JABAS_H;
					// 			llaveDet.CORRAL = detalle[j].CORRAL;
					// 			llaveDet.PESOPROMMACHO = detalle[j].PESO_PROM_M;
					// 			llaveDet.PESOPROMHEMBRA = detalle[j].PESO_PROM_H;
					// 			llaveDet.GALPON_TXT = detalle[j].GALPON;
					// 			llaveDet.GALPON = detalle[j].GALPON;
					// 			llaveDet.PRODUCTO_TXT = detalle[j].DES_PRODUCTO + " - " + detalle[j].MATNR;
					// 			llaveDet.PRODUCTO = detalle[j].MATNR;
					// 			llaveDet.LIFNR_CAP = detalle[j].LIFNR_CAP;
					// 			// var valorId = j + 1;
					// 			// llaveDet.ID = valorId;
					// 			llaveDet.ID = detalle[j].CORRELATIVO;
					// 			vectorDet.push(llaveDet);
					// 		}
					// 	}
					// 	llaveOrdenPeso.DETALLE = vectorDet;
					// 	vector.push(llaveOrdenPeso);
					// }
					// this.conteoGranja = nuevo.contenido.ITAB[0].CAPTURA_CAB2.length;
					// console.log(vector);
					// model.setProperty("/orgAtrapadoGranja", vector);
					// this.pressGo("detailEditarAtrapado");
				} else if (nuevo.estado === "Error") {
					this.generarMensajeError2(nuevo);
					sap.m.MessageToast.show("No se pudo realizar la acción del editado.");
				} else {
					this.generarMensajeError2(nuevo);
					sap.m.MessageToast.show("No se pudo realizar la acción del editado.");
				}
			},
			btnEditarPesadaFinal: function (evt) {
				var model = this.getView().getModel();
				var objeto = evt.getSource().getBindingContext().getObject();
				console.log("btnEditarPesadaFinal");
				console.log(objeto);
				if (objeto.IMPORTADO === "" || this.idSeccionSAP === "5") {
					var llave = {};
					llave = objeto;
					console.log(objeto);
					var vector = [];
					vector.push(llave);
					model.setProperty("/ordeIngSeleccionado", vector);
					var cantidadItems = this.getView().byId("idComboUbicacionF").getItems().length;
					if (cantidadItems !== 0) {
						try {
							this.getView().byId("idComboUbicacionF").setSelectedKey(objeto.ID_UBI);
						} catch (err) {
							var item = this.getView().byId("idComboUbicacionF").getItems()[0];
							this.getView().byId("idComboUbicacionF").setSelectedItem(item, true);
						}
					}

					this.getView().byId("idTituloLinkEditarPesFinal").setCurrentLocationText("Editar");
					this.getView().byId("idTituloEditarPesFinal").setText("Editar pesada");
					this.getView().byId("idPanelEditarF").setHeaderText("Editar Pesada Final");
					this.getView().byId("idComboUbicacionF").setEditable(true);
					this.getView().byId("idPesoPesadoF").setEditable(true);
					this.getView().byId("DTP3F").setEditable(true);
					this.getView().byId("DTP4F").setEditable(true);
					this.getView().byId("idIncidenciaF").setEditable(true);
					this.getView().byId("idUnidadessF").setEditable(true);
					this.getView().byId("idComentarioPesajeF").setEditable(true);
					this.getView().byId("idStepPesadoF").setEditable(true);
					this.getView().byId("idTicketPesada3").setEditable(true);
					this.getView().byId("idGuardarPesoF").setVisible(true);
					this.getView().byId("idLabelEspacioIn66").setVisible(false);

					this.getView().byId("idStepPesadoF").setValue(objeto.JABAS_VACIAS.toString());
					// this.getView().byId("idPesoPesadoF").setValue(objeto.PESO_AVE);
					if (this.getView().byId("idIncidenciaF").getItems().length !== 0) {
						this.getView().byId("idIncidenciaF").setSelectedKey(objeto.ID_INCI);
					}
					this.getView().byId("idPesoPesadoF").setValue(objeto.PESO);
					var fechaIngreso = objeto.FEC_INGRESO;
					fechaIngreso = fechaIngreso.split("-");
					var horaIngreso = objeto.HOR_INGRESO;
					horaIngreso = horaIngreso.split(":");
					var fechaIngPicker = new Date();
					var diaIngreso = fechaIngreso[2].toString();
					var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
					var anoIngreso = fechaIngreso[0].toString();

					var horIngreso = horaIngreso[0].toString();
					var minutoIngreso = horaIngreso[1].toString();
					var segundoIngreso = horaIngreso[2].toString();
					fechaIngPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
					fechaIngPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
					this.getView().byId("DTP3F").setDateValue(fechaIngPicker);

					if (this.idSeccionSAP === "2") {
						this.getView().byId("idLabelCantJab2F").setVisible(false);
						this.getView().byId("idStepPesadoF").setVisible(false);
						this.getView().byId("idLabelEspacioIn05").setVisible(true);
						this.getView().byId("idLabelEspacioIn06").setVisible(true);
						this.getView().byId("idToolbarValorOpcF").setVisible(false);
						// this.getView().byId("idEspacio05").setVisible(true);
						// this.getView().byId("idEspacio06").setVisible(true);
					} else {
						this.getView().byId("idLabelCantJab2F").setVisible(true);
						this.getView().byId("idStepPesadoF").setVisible(true);
						this.getView().byId("idLabelEspacioIn05").setVisible(false);
						this.getView().byId("idLabelEspacioIn06").setVisible(false);
						this.getView().byId("idToolbarValorOpcF").setVisible(true);
						// this.getView().byId("idEspacio05").setVisible(false);
						// this.getView().byId("idEspacio06").setVisible(false);
					}

					var fechaIngreso = objeto.FEC_SALIDA;
					fechaIngreso = fechaIngreso.split("-");
					var horaIngreso = objeto.HOR_SALIDA;
					horaIngreso = horaIngreso.split(":");
					var fechaSalPicker = new Date();
					var diaIngreso = fechaIngreso[2].toString();
					var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
					var anoIngreso = fechaIngreso[0].toString();

					var horIngreso = horaIngreso[0].toString();
					var minutoIngreso = horaIngreso[1].toString();
					var segundoIngreso = horaIngreso[2].toString();
					fechaSalPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
					fechaSalPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
					this.getView().byId("DTP4F").setDateValue(fechaSalPicker);
					this.getView().byId("idComentarioPesajeF").setValue(objeto.COMENTARIO);
					this.getView().byId("idTicketPesada3").setValue(objeto.TICKET);
					this.getView().byId("idUnidadessF").setValue(objeto.UNIDADES.toString());

					this.pressGo("detailEditarPesadaFinal");
				} else {
					var dialog = new sap.m.Dialog({
						title: "Mensaje de alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "La orden de ingreso está siendo tratada por el APK, ¿desea continuar?"
						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							icon: "sap-icon://accept",
							press: function () {
								dialog.close();
								var llave = {};
								llave = objeto;
								console.log(objeto);
								var vector = [];
								vector.push(llave);
								model.setProperty("/ordeIngSeleccionado", vector);
								var cantidadItems = this.getView().byId("idComboUbicacionF").getItems().length;
								if (cantidadItems !== 0) {
									try {
										this.getView().byId("idComboUbicacionF").setSelectedKey(objeto.ID_UBI);
									} catch (err) {
										var item = this.getView().byId("idComboUbicacionF").getItems()[0];
										this.getView().byId("idComboUbicacionF").setSelectedItem(item, true);
									}
								}

								this.getView().byId("idTituloLinkEditarPesFinal").setCurrentLocationText("Editar");
								this.getView().byId("idTituloEditarPesFinal").setText("Editar pesada");
								this.getView().byId("idPanelEditarF").setHeaderText("Editar Pesada Final");
								this.getView().byId("idComboUbicacionF").setEditable(true);
								this.getView().byId("idPesoPesadoF").setEditable(true);
								this.getView().byId("DTP3F").setEditable(true);
								this.getView().byId("DTP4F").setEditable(true);
								this.getView().byId("idIncidenciaF").setEditable(true);
								this.getView().byId("idUnidadessF").setEditable(true);
								this.getView().byId("idComentarioPesajeF").setEditable(true);
								this.getView().byId("idStepPesadoF").setEditable(true);
								this.getView().byId("idTicketPesada3").setEditable(true);
								this.getView().byId("idGuardarPesoF").setVisible(true);
								this.getView().byId("idLabelEspacioIn66").setVisible(false);

								this.getView().byId("idStepPesadoF").setValue(objeto.JABAS_VACIAS.toString());
								// this.getView().byId("idPesoPesadoF").setValue(objeto.PESO_AVE);
								if (this.getView().byId("idIncidenciaF").getItems().length !== 0) {
									this.getView().byId("idIncidenciaF").setSelectedKey(objeto.ID_INCI);
								}
								this.getView().byId("idPesoPesadoF").setValue(objeto.PESO);
								var fechaIngreso = objeto.FEC_INGRESO;
								fechaIngreso = fechaIngreso.split("-");
								var horaIngreso = objeto.HOR_INGRESO;
								horaIngreso = horaIngreso.split(":");
								var fechaIngPicker = new Date();
								var diaIngreso = fechaIngreso[2].toString();
								var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
								var anoIngreso = fechaIngreso[0].toString();

								var horIngreso = horaIngreso[0].toString();
								var minutoIngreso = horaIngreso[1].toString();
								var segundoIngreso = horaIngreso[2].toString();
								fechaIngPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
								fechaIngPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
								this.getView().byId("DTP3F").setDateValue(fechaIngPicker);

								if (this.idSeccionSAP === "2") {
									this.getView().byId("idLabelCantJab2F").setVisible(false);
									this.getView().byId("idStepPesadoF").setVisible(false);
									this.getView().byId("idLabelEspacioIn05").setVisible(true);
									this.getView().byId("idLabelEspacioIn06").setVisible(true);
									this.getView().byId("idToolbarValorOpcF").setVisible(false);
									// this.getView().byId("idEspacio05").setVisible(true);
									// this.getView().byId("idEspacio06").setVisible(true);
								} else {
									this.getView().byId("idLabelCantJab2F").setVisible(true);
									this.getView().byId("idStepPesadoF").setVisible(true);
									this.getView().byId("idLabelEspacioIn05").setVisible(false);
									this.getView().byId("idLabelEspacioIn06").setVisible(false);
									this.getView().byId("idToolbarValorOpcF").setVisible(true);
									// this.getView().byId("idEspacio05").setVisible(false);
									// this.getView().byId("idEspacio06").setVisible(false);
								}

								var fechaIngreso = objeto.FEC_SALIDA;
								fechaIngreso = fechaIngreso.split("-");
								var horaIngreso = objeto.HOR_SALIDA;
								horaIngreso = horaIngreso.split(":");
								var fechaSalPicker = new Date();
								var diaIngreso = fechaIngreso[2].toString();
								var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
								var anoIngreso = fechaIngreso[0].toString();

								var horIngreso = horaIngreso[0].toString();
								var minutoIngreso = horaIngreso[1].toString();
								var segundoIngreso = horaIngreso[2].toString();
								fechaSalPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
								fechaSalPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
								this.getView().byId("DTP4F").setDateValue(fechaSalPicker);
								this.getView().byId("idComentarioPesajeF").setValue(objeto.COMENTARIO);
								this.getView().byId("idTicketPesada3").setValue(objeto.TICKET);
								this.getView().byId("idUnidadessF").setValue(objeto.UNIDADES.toString());

								this.pressGo("detailEditarPesadaFinal");
							}.bind(this)
						}),
						endButton: new sap.m.Button({
							text: "Cerrar",
							icon: "sap-icon://decline",
							press: function () {
								dialog.close();
							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});
					dialog.open();
				}

			},
			btnResumenPesadaFinal: function (evt) {
				console.log("LLEGO RESUMEN");
				var model = this.getView().getModel();
				var objeto = evt.getSource().getBindingContext().getObject();
				var llave = {};
				llave = objeto;
				console.log(objeto);
				var vector = [];
				vector.push(llave);
				model.setProperty("/ordeIngSeleccionado", vector);
				var cantidadItems = this.getView().byId("idComboUbicacionF").getItems().length;
				if (cantidadItems !== 0) {
					try {
						this.getView().byId("idComboUbicacionF").setSelectedKey(objeto.ID_UBI);
					} catch (err) {
						var item = this.getView().byId("idComboUbicacionF").getItems()[0];
						this.getView().byId("idComboUbicacionF").setSelectedItem(item, true);
					}
				}

				this.getView().byId("idTituloLinkEditarPesFinal").setCurrentLocationText("Resumen");
				this.getView().byId("idTituloEditarPesFinal").setText("Resumen pesada");
				this.getView().byId("idPanelEditarF").setHeaderText("Resumen Pesada Final");
				this.getView().byId("idComboUbicacionF").setEditable(false);
				this.getView().byId("idPesoPesadoF").setEditable(false);
				this.getView().byId("DTP3F").setEditable(false);
				this.getView().byId("DTP4F").setEditable(false);
				this.getView().byId("idIncidenciaF").setEditable(false);
				this.getView().byId("idUnidadessF").setEditable(false);
				this.getView().byId("idComentarioPesajeF").setEditable(false);
				this.getView().byId("idStepPesadoF").setEditable(false);
				this.getView().byId("idTicketPesada3").setEditable(false);
				this.getView().byId("idGuardarPesoF").setVisible(false);
				this.getView().byId("idLabelEspacioIn66").setVisible(true);

				this.getView().byId("idStepPesadoF").setValue(objeto.JABAS_VACIAS.toString());
				// this.getView().byId("idPesoPesadoF").setValue(objeto.PESO_AVE);
				if (this.getView().byId("idIncidenciaF").getItems().length !== 0) {
					this.getView().byId("idIncidenciaF").setSelectedKey(objeto.ID_INCI);
				}


				this.getView().byId("idPesoPesadoF").setValue(objeto.PESO);
				var fechaIngreso = objeto.FEC_INGRESO;
				fechaIngreso = fechaIngreso.split("-");
				var horaIngreso = objeto.HOR_INGRESO;
				horaIngreso = horaIngreso.split(":");
				var fechaIngPicker = new Date();
				var diaIngreso = fechaIngreso[2].toString();
				var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
				var anoIngreso = fechaIngreso[0].toString();

				var horIngreso = horaIngreso[0].toString();
				var minutoIngreso = horaIngreso[1].toString();
				var segundoIngreso = horaIngreso[2].toString();
				fechaIngPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
				fechaIngPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
				console.log(fechaIngPicker);
				this.getView().byId("DTP3F").setDateValue(fechaIngPicker);

				if (this.idSeccionSAP === "2") {
					this.getView().byId("idLabelCantJab2F").setVisible(false);
					this.getView().byId("idStepPesadoF").setVisible(false);
					this.getView().byId("idLabelEspacioIn05").setVisible(true);
					this.getView().byId("idLabelEspacioIn06").setVisible(true);
					this.getView().byId("idToolbarValorOpcF").setVisible(false);
					// this.getView().byId("idEspacio05").setVisible(true);
					// this.getView().byId("idEspacio06").setVisible(true);
				} else {
					this.getView().byId("idLabelCantJab2F").setVisible(true);
					this.getView().byId("idStepPesadoF").setVisible(true);
					this.getView().byId("idLabelEspacioIn05").setVisible(false);
					this.getView().byId("idLabelEspacioIn06").setVisible(false);
					this.getView().byId("idToolbarValorOpcF").setVisible(true);
					// this.getView().byId("idEspacio05").setVisible(false);
					// this.getView().byId("idEspacio06").setVisible(false);
				}
				var fechaIngreso = objeto.FEC_SALIDA;
				fechaIngreso = fechaIngreso.split("-");
				var horaIngreso = objeto.HOR_SALIDA;
				horaIngreso = horaIngreso.split(":");
				var fechaSalPicker = new Date();
				var diaIngreso = fechaIngreso[2].toString();
				var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
				var anoIngreso = fechaIngreso[0].toString();

				var horIngreso = horaIngreso[0].toString();
				var minutoIngreso = horaIngreso[1].toString();
				var segundoIngreso = horaIngreso[2].toString();
				fechaSalPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
				fechaSalPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
				console.log(fechaSalPicker);
				this.getView().byId("DTP4F").setDateValue(fechaSalPicker);
				this.getView().byId("idComentarioPesajeF").setValue(objeto.COMENTARIO);
				this.getView().byId("idTicketPesada3").setValue(objeto.TICKET);
				this.getView().byId("idUnidadessF").setValue(objeto.UNIDADES.toString());

				this.pressGo("detailEditarPesadaFinal");

			},
			btnEditarPesada: function (evt) {
				var model = this.getView().getModel();
				var objeto = evt.getSource().getBindingContext().getObject();
				var llave = {};
				llave = objeto;
				console.log(objeto);
				var vector = [];
				vector.push(llave);
				model.setProperty("/ordeIngSeleccionado", vector);
				var cantidadItems = this.getView().byId("idComboUbicacion2").getItems().length;
				if (cantidadItems !== 0) {
					try {
						this.getView().byId("idComboUbicacion2").setSelectedKey(objeto.ID_UBI);
					} catch (err) {
						var item = this.getView().byId("idComboUbicacion2").getItems()[0];
						this.getView().byId("idComboUbicacion2").setSelectedItem(item, true);
					}
				}
				if (objeto.CANTIDAD_JABAS !== null && objeto.CANTIDAD_JABAS !== undefined) {
					this.getView().byId("idStepPesado2").setValue(objeto.CANTIDAD_JABAS.toString());
				}
				if (objeto.PESO_AVE !== null && objeto.PESO_AVE !== undefined) {
					this.getView().byId("idPesoPesado2").setValue(objeto.PESO_AVE);
				}
				if (objeto.PESO !== null && objeto.PESO !== undefined) {
					this.getView().byId("idPesoPesado2").setValue(objeto.PESO + "");
				}
				if (this.idSeccionSAP === "2") {
					this.getView().byId("idLabelCantJab3").setVisible(false);
					this.getView().byId("idStepPesado2").setVisible(false);
					this.getView().byId("idLabelEspacioIn03").setVisible(true);
					this.getView().byId("idLabelEspacioIn04").setVisible(true);
					// this.getView().byId("idEspacio05").setVisible(true);
					// this.getView().byId("idEspacio06").setVisible(true);
				} else {
					this.getView().byId("idLabelCantJab3").setVisible(true);
					this.getView().byId("idStepPesado2").setVisible(true);
					this.getView().byId("idLabelEspacioIn03").setVisible(false);
					this.getView().byId("idLabelEspacioIn04").setVisible(false);
					// this.getView().byId("idEspacio05").setVisible(false);
					// this.getView().byId("idEspacio06").setVisible(false);
				}
				this.getView().byId("idLinkEditPes01").setVisible(false);
				this.getView().byId("idLinkEditPes02").setVisible(false);
				this.getView().byId("idLinkEditPes03").setVisible(false);
				var titulo = this.getView().byId("idPesadaTitulo").getText();
				console.log(titulo);
				if (titulo === "Listado Pesada Inicio") {
					this.getView().byId("idPanelEditar").setHeaderText("Editar Pesada Inicial");
					this.getView().byId("idLinkEditPes01").setVisible(true);
				} else if (titulo === "Listado Pesada Referencial") {
					this.getView().byId("idPanelEditar").setHeaderText("Editar Pesada Referencial");
					this.getView().byId("idLinkEditPes02").setVisible(true);
				} else if (titulo === "Listado Pesada Final") {
					this.getView().byId("idPanelEditar").setHeaderText("Editar Pesada Final");
					this.getView().byId("idLinkEditPes03").setVisible(true);
				}

				this.getView().byId("idListaLinkEdPesada").setCurrentLocationText("Editar");
				this.getView().byId("idTituloEditPesada").setText("Editar pesada");
				// this.getView().byId("idPanelEditar").setHeaderText("Editar Pesada Inicial");
				this.getView().byId("idComboUbicacion2").setEditable(true);
				this.getView().byId("idPesoPesado2").setEditable(true);
				this.getView().byId("DTP32").setEditable(true);
				this.getView().byId("DTP42").setEditable(true);
				this.getView().byId("idComentarioPesaje2").setEditable(true);
				this.getView().byId("idTicketPesada2").setEditable(true);
				this.getView().byId("idStepPesado2").setEditable(true);
				this.getView().byId("idGuardarPeso2").setVisible(true);
				this.getView().byId("idLabelEspacioIn44").setVisible(false);

				var fechaIngreso = objeto.FEC_INGRESO;
				fechaIngreso = fechaIngreso.split("-");
				var horaIngreso = objeto.HOR_INGRESO;
				horaIngreso = horaIngreso.split(":");
				var fechaIngPicker = new Date();
				var diaIngreso = fechaIngreso[2].toString();
				var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
				var anoIngreso = fechaIngreso[0].toString();

				var horIngreso = horaIngreso[0].toString();
				var minutoIngreso = horaIngreso[1].toString();
				var segundoIngreso = horaIngreso[2].toString();
				fechaIngPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
				fechaIngPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
				this.getView().byId("DTP32").setDateValue(fechaIngPicker);

				var fechaIngreso = objeto.FEC_SALIDA;
				fechaIngreso = fechaIngreso.split("-");
				var horaIngreso = objeto.HOR_SALIDA;
				horaIngreso = horaIngreso.split(":");
				var fechaSalPicker = new Date();
				var diaIngreso = fechaIngreso[2].toString();
				var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
				var anoIngreso = fechaIngreso[0].toString();

				var horIngreso = horaIngreso[0].toString();
				var minutoIngreso = horaIngreso[1].toString();
				var segundoIngreso = horaIngreso[2].toString();
				fechaSalPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
				fechaSalPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
				this.getView().byId("DTP42").setDateValue(fechaSalPicker);
				this.getView().byId("idTicketPesada2").setValue(objeto.TICKET);
				this.getView().byId("idComentarioPesaje2").setValue(objeto.COMENTARIO);

				this.pressGo("detailEditarPesada");

			},
			btnResumenPesada: function (evt) {
				var model = this.getView().getModel();
				var objeto = evt.getSource().getBindingContext().getObject();
				var llave = {};
				llave = objeto;
				console.log("RESUMEN PESAADA");
				console.log(objeto);
				var vector = [];
				vector.push(llave);
				model.setProperty("/ordeIngSeleccionado", vector);
				var cantidadItems = this.getView().byId("idComboUbicacion2").getItems().length;
				if (cantidadItems !== 0) {
					try {
						this.getView().byId("idComboUbicacion2").setSelectedKey(objeto.ID_UBI);
					} catch (err) {
						var item = this.getView().byId("idComboUbicacion2").getItems()[0];
						this.getView().byId("idComboUbicacion2").setSelectedItem(item, true);
					}
				}
				if (objeto.CANTIDAD_JABAS !== null && objeto.CANTIDAD_JABAS !== undefined) {
					this.getView().byId("idStepPesado2").setValue(objeto.CANTIDAD_JABAS.toString());
				}
				if (objeto.PESO_AVE !== null && objeto.PESO_AVE !== undefined) {
					this.getView().byId("idPesoPesado2").setValue(objeto.PESO_AVE);
				}
				if (objeto.PESO !== null && objeto.PESO !== undefined) {
					this.getView().byId("idPesoPesado2").setValue(objeto.PESO + "");
				}
				if (this.idSeccionSAP === "2") {
					this.getView().byId("idLabelCantJab3").setVisible(false);
					this.getView().byId("idStepPesado2").setVisible(false);
					this.getView().byId("idLabelEspacioIn03").setVisible(true);
					this.getView().byId("idLabelEspacioIn04").setVisible(true);
					// this.getView().byId("idEspacio05").setVisible(true);
					// this.getView().byId("idEspacio06").setVisible(true);
				} else {
					this.getView().byId("idLabelCantJab3").setVisible(true);
					this.getView().byId("idStepPesado2").setVisible(true);
					this.getView().byId("idLabelEspacioIn03").setVisible(false);
					this.getView().byId("idLabelEspacioIn04").setVisible(false);
					// this.getView().byId("idEspacio05").setVisible(false);
					// this.getView().byId("idEspacio06").setVisible(false);
				}

				this.getView().byId("idListaLinkEdPesada").setCurrentLocationText("Resumen");
				this.getView().byId("idTituloEditPesada").setText("Resumen pesada");
				this.getView().byId("idLinkEditPes01").setVisible(false);
				this.getView().byId("idLinkEditPes02").setVisible(false);
				this.getView().byId("idLinkEditPes03").setVisible(false);
				var titulo = this.getView().byId("idPesadaTitulo").getText();

				if (titulo === "Listado Pesada Inicio") {
					this.getView().byId("idPanelEditar").setHeaderText("Resumen Pesada Inicial");
					this.getView().byId("idLinkEditPes01").setVisible(true);
				} else if (titulo === "Listado Pesada Referencial") {
					this.getView().byId("idPanelEditar").setHeaderText("Resumen Pesada Referencial");
					this.getView().byId("idLinkEditPes02").setVisible(true);
				} else if (titulo === "Listado Pesada Final") {
					this.getView().byId("idPanelEditar").setHeaderText("Resumen Pesada Final");
					this.getView().byId("idLinkEditPes03").setVisible(true);
				}
				this.getView().byId("idComboUbicacion2").setEditable(false);
				this.getView().byId("idPesoPesado2").setEditable(false);
				this.getView().byId("DTP32").setEditable(false);
				this.getView().byId("DTP42").setEditable(false);
				this.getView().byId("idComentarioPesaje2").setEditable(false);
				this.getView().byId("idTicketPesada2").setEditable(false);
				this.getView().byId("idStepPesado2").setEditable(false);
				this.getView().byId("idGuardarPeso2").setVisible(false);
				this.getView().byId("idLabelEspacioIn44").setVisible(true);

				var fechaIngreso = objeto.FEC_INGRESO;
				fechaIngreso = fechaIngreso.split("-");
				var horaIngreso = objeto.HOR_INGRESO;
				horaIngreso = horaIngreso.split(":");
				var fechaIngPicker = new Date();
				var diaIngreso = fechaIngreso[2].toString();
				var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
				var anoIngreso = fechaIngreso[0].toString();

				var horIngreso = horaIngreso[0].toString();
				var minutoIngreso = horaIngreso[1].toString();
				var segundoIngreso = horaIngreso[2].toString();
				fechaIngPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
				fechaIngPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
				this.getView().byId("DTP32").setDateValue(fechaIngPicker);

				var fechaIngreso = objeto.FEC_SALIDA;
				fechaIngreso = fechaIngreso.split("-");
				var horaIngreso = objeto.HOR_SALIDA;
				horaIngreso = horaIngreso.split(":");
				var fechaSalPicker = new Date();
				var diaIngreso = fechaIngreso[2].toString();
				var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
				var anoIngreso = fechaIngreso[0].toString();

				var horIngreso = horaIngreso[0].toString();
				var minutoIngreso = horaIngreso[1].toString();
				var segundoIngreso = horaIngreso[2].toString();
				fechaSalPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
				fechaSalPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
				this.getView().byId("DTP42").setDateValue(fechaSalPicker);
				this.getView().byId("idTicketPesada2").setValue(objeto.TICKET);
				this.getView().byId("idComentarioPesaje2").setValue(objeto.COMENTARIO);

				this.pressGo("detailEditarPesada");

			},
			btnEditarLavada: function (evt) {
				var model = this.getView().getModel();
				var objeto = evt.getSource().getBindingContext().getObject();
				console.log(objeto);
				if (objeto.IMPORTADO === "" || this.idSeccionSAP === "5") {
					var llave = {};
					llave = objeto;
					var vector = [];
					vector.push(llave);
					model.setProperty("/ordeIngSeleccionado", vector);
					var cantidadItems = this.getView().byId("idComboUbicacionLav2").getItems().length;
					if (cantidadItems !== 0) {
						try {
							this.getView().byId("idComboUbicacionLav2").setSelectedKey(objeto.ID_UBI);
						} catch (err) {
							var item = this.getView().byId("idComboUbicacionLav2").getItems()[0];
							this.getView().byId("idComboUbicacionLav2").setSelectedItem(item, true);
						}
					}
					if (this.idSeccionSAP === "2" || this.idSeccionSAP === "3") {
						this.getView().byId("idLabelCantJabE").setVisible(false);
						this.getView().byId("idJabasE").setVisible(false);
						this.getView().byId("idCampoVacio01E").setVisible(true);
						this.getView().byId("idCampoVacio02E").setVisible(true);
					} else {
						this.getView().byId("idLabelCantJabE").setVisible(true);
						this.getView().byId("idJabasE").setVisible(true);
						this.getView().byId("idJabasE").setValue(objeto.CANTIDAD_JABAS);
						this.getView().byId("idCampoVacio01E").setVisible(false);
						this.getView().byId("idCampoVacio02E").setVisible(false);
					}

					this.getView().byId("idListLinkLavado").setCurrentLocationText("Editar Lavado");
					this.getView().byId("idTituloEditarLavado").setText("Editar");
					this.getView().byId("idPanelLavado").setHeaderText("Editar Lavado");
					this.getView().byId("idComboUbicacionLav2").setEditable(true);
					this.getView().byId("DTP52").setEditable(true);
					this.getView().byId("DTP62").setEditable(true);
					this.getView().byId("DTP72").setEditable(true);
					this.getView().byId("DTP82").setEditable(true);
					this.getView().byId("idComentarioLavado2").setEditable(true);
					this.getView().byId("idTicketLavado2").setEditable(true);
					this.getView().byId("idTicketLavado2").setEditable(true);
					this.getView().byId("idEspacioLavadoRe").setVisible(false);
					this.getView().byId("idGuardarLavado2").setVisible(true);

					var fechaIngreso = objeto.FEC_INGRESO;
					fechaIngreso = fechaIngreso.split("-");
					var horaIngreso = objeto.HOR_INGRESO;
					horaIngreso = horaIngreso.split(":");
					var fechaIngPicker = new Date();
					var diaIngreso = fechaIngreso[2].toString();
					var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
					var anoIngreso = fechaIngreso[0].toString();

					var horIngreso = horaIngreso[0].toString();
					var minutoIngreso = horaIngreso[1].toString();
					var segundoIngreso = horaIngreso[2].toString();
					fechaIngPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
					fechaIngPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
					this.getView().byId("DTP52").setDateValue(fechaIngPicker);

					var fechaIngreso = objeto.FEC_SALIDA;
					fechaIngreso = fechaIngreso.split("-");
					var horaIngreso = objeto.HOR_SALIDA;
					horaIngreso = horaIngreso.split(":");
					var fechaSalPicker = new Date();
					var diaIngreso = fechaIngreso[2].toString();
					var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
					var anoIngreso = fechaIngreso[0].toString();

					var horIngreso = horaIngreso[0].toString();
					var minutoIngreso = horaIngreso[1].toString();
					var segundoIngreso = horaIngreso[2].toString();
					fechaSalPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
					fechaSalPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
					this.getView().byId("DTP62").setDateValue(fechaSalPicker);

					var fechaIngreso = objeto.FEC_FIN;
					fechaIngreso = fechaIngreso.split("-");
					var horaIngreso = objeto.HOR_FIN;
					horaIngreso = horaIngreso.split(":");
					var fechaFinPicker = new Date();
					var diaIngreso = fechaIngreso[2].toString();
					var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
					var anoIngreso = fechaIngreso[0].toString();

					var horIngreso = horaIngreso[0].toString();
					var minutoIngreso = horaIngreso[1].toString();
					var segundoIngreso = horaIngreso[2].toString();
					fechaFinPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
					fechaFinPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
					this.getView().byId("DTP82").setDateValue(fechaFinPicker);

					var fechaIngreso = objeto.FEC_INICIO;
					fechaIngreso = fechaIngreso.split("-");
					var horaIngreso = objeto.HOR_INICIO;
					horaIngreso = horaIngreso.split(":");
					var fechaIniPicker = new Date();
					var diaIngreso = fechaIngreso[2].toString();
					var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
					var anoIngreso = fechaIngreso[0].toString();

					var horIngreso = horaIngreso[0].toString();
					var minutoIngreso = horaIngreso[1].toString();
					var segundoIngreso = horaIngreso[2].toString();
					fechaIniPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
					fechaIniPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
					this.getView().byId("DTP72").setDateValue(fechaIniPicker);
					this.getView().byId("idComentarioLavado2").setValue(objeto.COMENTARIO);
					this.getView().byId("idTicketLavado2").setValue(objeto.TICKET);

					this.pressGo("detailEditarLavado");
				} else {
					var dialog = new sap.m.Dialog({
						title: "Mensaje de alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "La orden de ingreso está siendo tratada por el APK, ¿desea continuar?"

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							icon: "sap-icon://accept",
							press: function () {
								dialog.close();
								var llave = {};
								llave = objeto;
								var vector = [];
								vector.push(llave);
								model.setProperty("/ordeIngSeleccionado", vector);
								var cantidadItems = this.getView().byId("idComboUbicacionLav2").getItems().length;
								if (cantidadItems !== 0) {
									try {
										this.getView().byId("idComboUbicacionLav2").setSelectedKey(objeto.ID_UBI);
									} catch (err) {
										var item = this.getView().byId("idComboUbicacionLav2").getItems()[0];
										this.getView().byId("idComboUbicacionLav2").setSelectedItem(item, true);
									}
								}

								this.getView().byId("idListLinkLavado").setCurrentLocationText("Editar Lavado");
								this.getView().byId("idTituloEditarLavado").setText("Editar");
								this.getView().byId("idPanelLavado").setHeaderText("Editar Lavado");
								this.getView().byId("idComboUbicacionLav2").setEditable(true);
								this.getView().byId("DTP52").setEditable(true);
								this.getView().byId("DTP62").setEditable(true);
								this.getView().byId("DTP72").setEditable(true);
								this.getView().byId("DTP82").setEditable(true);
								this.getView().byId("idComentarioLavado2").setEditable(true);
								this.getView().byId("idTicketLavado2").setEditable(true);
								this.getView().byId("idTicketLavado2").setEditable(true);
								this.getView().byId("idEspacioLavadoRe").setVisible(false);
								this.getView().byId("idGuardarLavado2").setVisible(true);
								if (this.idSeccionSAP === "2" || this.idSeccionSAP === "3") {
									this.getView().byId("idLabelCantJabE").setVisible(false);
									this.getView().byId("idJabasE").setVisible(false);
									this.getView().byId("idCampoVacio01E").setVisible(true);
									this.getView().byId("idCampoVacio02E").setVisible(true);
								} else {
									this.getView().byId("idLabelCantJabE").setVisible(true);
									this.getView().byId("idJabasE").setVisible(true);
									this.getView().byId("idJabasE").setValue(objeto.CANTIDAD_JABAS);
									this.getView().byId("idCampoVacio01E").setVisible(false);
									this.getView().byId("idCampoVacio02E").setVisible(false);
								}
								var fechaIngreso = objeto.FEC_INGRESO;
								fechaIngreso = fechaIngreso.split("-");
								var horaIngreso = objeto.HOR_INGRESO;
								horaIngreso = horaIngreso.split(":");
								var fechaIngPicker = new Date();
								var diaIngreso = fechaIngreso[2].toString();
								var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
								var anoIngreso = fechaIngreso[0].toString();

								var horIngreso = horaIngreso[0].toString();
								var minutoIngreso = horaIngreso[1].toString();
								var segundoIngreso = horaIngreso[2].toString();
								fechaIngPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
								fechaIngPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
								this.getView().byId("DTP52").setDateValue(fechaIngPicker);

								var fechaIngreso = objeto.FEC_SALIDA;
								fechaIngreso = fechaIngreso.split("-");
								var horaIngreso = objeto.HOR_SALIDA;
								horaIngreso = horaIngreso.split(":");
								var fechaSalPicker = new Date();
								var diaIngreso = fechaIngreso[2].toString();
								var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
								var anoIngreso = fechaIngreso[0].toString();

								var horIngreso = horaIngreso[0].toString();
								var minutoIngreso = horaIngreso[1].toString();
								var segundoIngreso = horaIngreso[2].toString();
								fechaSalPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
								fechaSalPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
								this.getView().byId("DTP62").setDateValue(fechaSalPicker);

								var fechaIngreso = objeto.FEC_FIN;
								fechaIngreso = fechaIngreso.split("-");
								var horaIngreso = objeto.HOR_FIN;
								horaIngreso = horaIngreso.split(":");
								var fechaFinPicker = new Date();
								var diaIngreso = fechaIngreso[2].toString();
								var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
								var anoIngreso = fechaIngreso[0].toString();

								var horIngreso = horaIngreso[0].toString();
								var minutoIngreso = horaIngreso[1].toString();
								var segundoIngreso = horaIngreso[2].toString();
								fechaFinPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
								fechaFinPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
								this.getView().byId("DTP82").setDateValue(fechaFinPicker);

								var fechaIngreso = objeto.FEC_INICIO;
								fechaIngreso = fechaIngreso.split("-");
								var horaIngreso = objeto.HOR_INICIO;
								horaIngreso = horaIngreso.split(":");
								var fechaIniPicker = new Date();
								var diaIngreso = fechaIngreso[2].toString();
								var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
								var anoIngreso = fechaIngreso[0].toString();

								var horIngreso = horaIngreso[0].toString();
								var minutoIngreso = horaIngreso[1].toString();
								var segundoIngreso = horaIngreso[2].toString();
								fechaIniPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
								fechaIniPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
								this.getView().byId("DTP72").setDateValue(fechaIniPicker);
								this.getView().byId("idComentarioLavado2").setValue(objeto.COMENTARIO);
								this.getView().byId("idTicketLavado2").setValue(objeto.TICKET);

								this.pressGo("detailEditarLavado");
							}.bind(this)
						}),
						endButton: new sap.m.Button({
							text: "Cerrar",
							icon: "sap-icon://decline",
							press: function () {
								dialog.close();
							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});
					dialog.open();
				}
			},
			btnResumenLavada: function (evt) {
				var model = this.getView().getModel();
				var objeto = evt.getSource().getBindingContext().getObject();
				var llave = {};
				llave = objeto;
				var vector = [];
				vector.push(llave);
				model.setProperty("/ordeIngSeleccionado", vector);
				var cantidadItems = this.getView().byId("idComboUbicacionLav2").getItems().length;
				if (cantidadItems !== 0) {
					try {
						this.getView().byId("idComboUbicacionLav2").setSelectedKey(objeto.ID_UBI);
					} catch (err) {
						var item = this.getView().byId("idComboUbicacionLav2").getItems()[0];
						this.getView().byId("idComboUbicacionLav2").setSelectedItem(item, true);
					}
				}

				this.getView().byId("idListLinkLavado").setCurrentLocationText("Resumen Lavado");
				this.getView().byId("idTituloEditarLavado").setText("Resumen");
				this.getView().byId("idPanelLavado").setHeaderText("Resumen Lavado");
				this.getView().byId("idComboUbicacionLav2").setEditable(false);
				this.getView().byId("DTP52").setEditable(false);
				this.getView().byId("DTP62").setEditable(false);
				this.getView().byId("DTP72").setEditable(false);
				this.getView().byId("DTP82").setEditable(false);
				this.getView().byId("idComentarioLavado2").setEditable(false);
				this.getView().byId("idTicketLavado2").setEditable(false);
				this.getView().byId("idTicketLavado2").setEditable(false);
				this.getView().byId("idJabasE").setEditable(false);
				this.getView().byId("idEspacioLavadoRe").setVisible(true);
				this.getView().byId("idGuardarLavado2").setVisible(false);

				var fechaIngreso = objeto.FEC_INGRESO;
				fechaIngreso = fechaIngreso.split("-");
				var horaIngreso = objeto.HOR_INGRESO;
				horaIngreso = horaIngreso.split(":");
				var fechaIngPicker = new Date();
				var diaIngreso = fechaIngreso[2].toString();
				var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
				var anoIngreso = fechaIngreso[0].toString();

				var horIngreso = horaIngreso[0].toString();
				var minutoIngreso = horaIngreso[1].toString();
				var segundoIngreso = horaIngreso[2].toString();
				fechaIngPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
				fechaIngPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
				this.getView().byId("DTP52").setDateValue(fechaIngPicker);

				var fechaIngreso = objeto.FEC_SALIDA;
				fechaIngreso = fechaIngreso.split("-");
				var horaIngreso = objeto.HOR_SALIDA;
				horaIngreso = horaIngreso.split(":");
				var fechaSalPicker = new Date();
				var diaIngreso = fechaIngreso[2].toString();
				var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
				var anoIngreso = fechaIngreso[0].toString();

				var horIngreso = horaIngreso[0].toString();
				var minutoIngreso = horaIngreso[1].toString();
				var segundoIngreso = horaIngreso[2].toString();
				fechaSalPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
				fechaSalPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
				this.getView().byId("DTP62").setDateValue(fechaSalPicker);

				var fechaIngreso = objeto.FEC_FIN;
				fechaIngreso = fechaIngreso.split("-");
				var horaIngreso = objeto.HOR_FIN;
				horaIngreso = horaIngreso.split(":");
				var fechaFinPicker = new Date();
				var diaIngreso = fechaIngreso[2].toString();
				var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
				var anoIngreso = fechaIngreso[0].toString();

				var horIngreso = horaIngreso[0].toString();
				var minutoIngreso = horaIngreso[1].toString();
				var segundoIngreso = horaIngreso[2].toString();
				fechaFinPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
				fechaFinPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
				this.getView().byId("DTP82").setDateValue(fechaFinPicker);

				var fechaIngreso = objeto.FEC_INICIO;
				fechaIngreso = fechaIngreso.split("-");
				var horaIngreso = objeto.HOR_INICIO;
				horaIngreso = horaIngreso.split(":");
				var fechaIniPicker = new Date();
				var diaIngreso = fechaIngreso[2].toString();
				var mesIngreso = parseInt(fechaIngreso[1].toString()) - 1;
				var anoIngreso = fechaIngreso[0].toString();

				var horIngreso = horaIngreso[0].toString();
				var minutoIngreso = horaIngreso[1].toString();
				var segundoIngreso = horaIngreso[2].toString();
				fechaIniPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
				fechaIniPicker.setHours(parseInt(horIngreso.toString()), parseInt(minutoIngreso.toString()), parseInt(segundoIngreso.toString()));
				this.getView().byId("DTP72").setDateValue(fechaIniPicker);
				this.getView().byId("idComentarioLavado2").setValue(objeto.COMENTARIO);
				this.getView().byId("idTicketLavado2").setValue(objeto.TICKET);
				if (this.idSeccionSAP === "2" || this.idSeccionSAP === "3") {
					this.getView().byId("idLabelCantJabE").setVisible(false);
					this.getView().byId("idJabasE").setVisible(false);
					this.getView().byId("idCampoVacio01E").setVisible(true);
					this.getView().byId("idCampoVacio02E").setVisible(true);
				} else {
					this.getView().byId("idLabelCantJabE").setVisible(true);
					this.getView().byId("idJabasE").setVisible(true);
					this.getView().byId("idJabasE").setValue(objeto.CANTIDAD_JABAS);
					this.getView().byId("idCampoVacio01E").setVisible(false);
					this.getView().byId("idCampoVacio02E").setVisible(false);
				}
				this.pressGo("detailEditarLavado");

			},
			fechaHoraFormatoDate: function (fecha) {
				fecha = fecha.split(" - ");
				var horaIngreso = fecha[0];
				horaIngreso = horaIngreso.split(":");
				var fechaIngreso = fecha[1];
				fechaIngreso = fechaIngreso.split("/");
				var anoIngreso = fechaIngreso[2];
				var mesIngreso = fechaIngreso[1];
				var diaIngreso = fechaIngreso[0];
				var horaIngreso = horaIngreso[0];
				var minutoIngreso = horaIngreso[1];

				var fechaIngPicker = new Date();
				mesIngreso = parseInt(mesIngreso.toString()) - 1;
				fechaIngPicker.setFullYear(parseInt(anoIngreso.toString()), mesIngreso, parseInt(diaIngreso.toString()));
				fechaIngPicker.setHours(parseInt(horaIngreso.toString()), parseInt(minutoIngreso.toString()));
				return fechaIngPicker;
			},
			btnEditarPesadaGuardar: function (evt) {
				this.getView().setBusy(true);
				this.getView().byId("idGuardarPeso2").setEnabled(false);
				var canContinue = true;
				var inputs = [
					//this.getView().byId("idStepPesado2"),
					this.getView().byId("idPesoPesado2"),
					this.getView().byId("DTP32"),
					this.getView().byId("DTP42")
				];
				var fechas2 = [
					this.getView().byId("DTP32"),
					this.getView().byId("DTP42")
				];
				var selects = [
					this.getView().byId("idComboUbicacion2")
				];
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue) {
					if (this.tipoPesada === "FINAL" || this.idSeccionSAP !== "2") {
						var inputValor = this.getView().byId("idPesoPesado2");
						var valor = parseInt(inputValor.getValue().toString());
						if (valor === 0) {
							inputValor.setValueState("Error");
							canContinue = false;
						}
					}
				}
				if (canContinue) {
					var model = this.getView().getModel();
					var fehca01 = this.getView().byId("DTP32").getDateValue();
					var fehca02 = this.getView().byId("DTP42").getDateValue();
					if (fehca01 > fehca02) {
						canContinue = false;
					}
					if (canContinue) {
						var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
						var llaveOrdenPeso = {};
						var fechaIngreso = this.getView().byId("DTP32").getValue();
						var fechaIngresoSplit = fechaIngreso.split(" - ");
						var fechaSalida = this.getView().byId("DTP42").getValue();
						var fechaSalidaSplit = fechaSalida.split(" - ");

						llaveOrdenPeso.AEDAT = ordeIngSeleccionado[0].AEDAT;
						llaveOrdenPeso.AENAM = ordeIngSeleccionado[0].AENAM;
						llaveOrdenPeso.AEZET = ordeIngSeleccionado[0].AEZET;
						if (this.idSeccionSAP === "2") {
							llaveOrdenPeso.CANTIDAD_JABAS = "";
						} else {
							llaveOrdenPeso.CANTIDAD_JABAS = parseInt(this.getView().byId("idStepPesado2").getValue().toString()).toString();
						}

						llaveOrdenPeso.CARRETA = ordeIngSeleccionado[0].CARRETA;
						llaveOrdenPeso.COMENTARIO = this.getView().byId("idComentarioPesaje2").getValue();

						llaveOrdenPeso.CONDUCTOR = ordeIngSeleccionado[0].CONDUCTOR;
						llaveOrdenPeso.DES_UBI = ordeIngSeleccionado[0].DES_UBI;
						llaveOrdenPeso.ERDAT = ordeIngSeleccionado[0].ERDAT;
						llaveOrdenPeso.ERNAM = ordeIngSeleccionado[0].ERNAM;
						llaveOrdenPeso.ERZET = ordeIngSeleccionado[0].ERZET;
						llaveOrdenPeso.FEC_INGRESO = fechaIngresoSplit[1];
						llaveOrdenPeso.FEC_SALIDA = fechaSalidaSplit[1];
						llaveOrdenPeso.HOR_INGRESO = fechaIngresoSplit[0];
						llaveOrdenPeso.HOR_SALIDA = fechaSalidaSplit[0];
						llaveOrdenPeso.ID = ordeIngSeleccionado[0].ID;
						llaveOrdenPeso.TICKET = this.getView().byId("idTicketPesada2").getValue();
						llaveOrdenPeso.ID_UBI = this.getView().byId("idComboUbicacion2").getSelectedItem().getKey();
						llaveOrdenPeso.KUNNR = ordeIngSeleccionado[0].KUNNR;
						llaveOrdenPeso.NAME1 = ordeIngSeleccionado[0].NAME1;
						llaveOrdenPeso.NAME_CONDUC = ordeIngSeleccionado[0].NAME_CONDUC;
						llaveOrdenPeso.NAME_TRANSP = ordeIngSeleccionado[0].NAME_TRANSP;
						var titulo = this.getView().byId("idPesadaTitulo").getText();
						if (titulo === "Listado Pesada Inicio") {
							llaveOrdenPeso.PESO_AVE = parseFloat(this.getView().byId("idPesoPesado2").getValue()).toFixed(2);
						} else if (titulo === "Listado Pesada Referencial") {
							llaveOrdenPeso.PESO = parseFloat(this.getView().byId("idPesoPesado2").getValue()).toFixed(2);
						}

						llaveOrdenPeso.TRANSPORTISTA = ordeIngSeleccionado[0].TRANSPORTISTA;
						llaveOrdenPeso.VEHICULO = ordeIngSeleccionado[0].VEHICULO;

						var ITAB = [];
						ITAB.push(llaveOrdenPeso);
						console.log(ITAB);
						ITAB = JSON.stringify(ITAB);
						if (this.tipoPesada === "INICIO") {
							var ID = "PESINMO";
						} else if (this.tipoPesada === "REF") {
							var ID = "PESREFCEMO";
						} else {
							var ID = "PESFIMO";
						}
						var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null +
							"/" + null +
							"/" + null + "/" + null;
						console.log(texto);
						$.ajax(texto, {
							type: 'GET',
							async: false,
							beforeSend: function (xhr) {
								xhr.setRequestHeader("X-CSRF-Token", "Fetch");
							},
							complete: function (xhr) {
								var token = xhr.getResponseHeader("X-CSRF-Token");
								$.ajax(texto, {
									type: 'POST',
									data: ITAB,
									beforeSend: function (xhr) {
										xhr.setRequestHeader('X-CSRF-Token', token);

									},
									success: function (response) {
										try {
											var llave = {};
											var vector = [];
											for (var r = 0; r < response.ITAB.length; r++) {
												llave = {};
												if (response.ITAB[r].MSGTYP === "S") {
													llave.type = "Success";
													llave.title = "Mensaje de éxito";
												} else if (response.ITAB[r].MSGTYP === "W") {
													llave.type = "Warning";
													llave.title = "Mensaje de alerta";
												} else {
													llave.type = "Error";
													llave.title = "Mensaje de error";
												}
												llave.id = response.ITAB[r].ID;
												llave.subtitle = response.ITAB[r].MSG;
												vector.push(llave);
											}
											model.setProperty("/ERRORES2", vector);
											sap.ui.core.BusyIndicator.hide();
											this.handleMessageViewPress("PESAJE");

										} catch (err) {
											console.log(err);
											var dialog2 = new sap.m.Dialog({
												title: 'Éxito',
												type: 'Message',
												state: 'Success',
												content: new sap.m.Text({
													text: "Se editó el Pesaje (" + llaveOrdenPeso.ID + ") con éxito."
												}),
												beginButton: new sap.m.Button({
													text: 'Aceptar',
													press: function () {
														this.getView().byId("idTablePesada").getBinding("rows").refresh(true);
														if (this.tipoPesada === "INICIO") {
															this.pressGo("detailPesadaInicial");
														}
														if (this.tipoPesada === "REF") {
															this.pressGo("detailPesadaReferencial");
														} else {
															this.pressGo("detailPesadaFinal");
														}
														// this.getSplitAppObj().to(this.createId(""));
														//this.busqueda(true);
														dialog2.close();
													}.bind(this)
												}),
												afterClose: function () {
													dialog2.destroy();
												}
											});
											dialog2.open();
										}
										this.getView().setBusy(false);
										this.getView().byId("idGuardarPeso2").setEnabled(true);
									}.bind(this),
									error: function (response) {
										this.generarMensajeError2(response);
										this.getView().setBusy(false);
										this.getView().byId("idGuardarPeso2").setEnabled(true);
									}.bind(this)
								});
							}.bind(this),
							success: function (response) { },
							error: function (response) {
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
								this.getView().byId("idGuardarPeso2").setEnabled(true);
							}.bind(this)
						});
					} else {
						var dialog = new sap.m.Dialog({
							title: "Alerta",
							type: "Message",
							icon: "sap-icon://away",
							state: "Warning",
							content: new sap.m.Text({
								text: "La hora de ingreso debe ser menor o igual a la hora de salida."

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();
								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});
						this.getView().byId("idGuardarPeso2").setEnabled(true);
						this.getView().setBusy(false);
						dialog.open();
					}
				} else {
					this.getView().byId("idGuardarPeso2").setEnabled(true);
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere seleccionar todos los campos."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}
			},
			btnEditarPesadaFinalGuardar: function () {
				this.getView().setBusy(true);
				this.getView().byId("idGuardarPesoF").setEnabled(false);
				var canContinue = true;
				var inputs = [
					this.getView().byId("idPesoPesadoF"),
					this.getView().byId("DTP3F"),
					this.getView().byId("DTP4F")
				];
				var fechas2 = [
					this.getView().byId("DTP3F"),
					this.getView().byId("DTP4F")
				];
				var selects = [
					this.getView().byId("idComboUbicacionF")
				];
				if (this.idSeccionSAP !== "2") {
					if (this.tipoPesada === "FINAL") {
						var valor = this.getView().byId("idStepPesadoF").getValue();
						if (valor === null || valor === undefined || valor === "") {
							inputs.push(this.getView().byId("idStepPesadoF"));
						} else {
							valor = parseFloat(valor.toString());
							if (valor < 0) {
								canContinue = false;
								this.getView().byId("idStepPesado").setValueState("Error");
							} else {
								this.getView().byId("idStepPesado").setValueState("None");
							}
						}
					} else {
						inputs.push(this.getView().byId("idStepPesadoF"));
					}
				} else {
					if (this.tipoPesada === "FINAL") {
						//selects.push(this.getView().byId("idIncidenciaF"));
						inputs.push(this.getView().byId("idUnidadessF"));
					}
				}
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue) {
					var inputValor = this.getView().byId("idPesoPesadoF");
					var valor = parseInt(inputValor.getValue().toString());
					if (valor === 0) {
						inputValor.setValueState("Error");
						canContinue = false;
					}
				}
				if (canContinue) {
					var model = this.getView().getModel();
					var fehca01 = this.getView().byId("DTP3F").getDateValue();
					var fehca02 = this.getView().byId("DTP4F").getDateValue();
					if (fehca01 > fehca02) {
						canContinue = false;
					}
					if (canContinue) {
						var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
						var llaveOrdenPeso = {};
						llaveOrdenPeso.MANDT = "";
						llaveOrdenPeso.ID = ordeIngSeleccionado[0].ID;
						llaveOrdenPeso.ID_UBI = this.getView().byId("idComboUbicacionF").getSelectedItem().getKey();
						var fechaIngreso = this.getView().byId("DTP3F").getValue();
						var fechaIngresoSplit = fechaIngreso.split(" - ");
						var fechaSalida = this.getView().byId("DTP4F").getValue();
						var fechaSalidaSplit = fechaSalida.split(" - ");
						llaveOrdenPeso.FEC_INGRESO = fechaIngresoSplit[1];
						llaveOrdenPeso.FEC_SALIDA = fechaSalidaSplit[1];
						llaveOrdenPeso.HOR_INGRESO = fechaIngresoSplit[0];
						llaveOrdenPeso.HOR_SALIDA = fechaSalidaSplit[0];

						llaveOrdenPeso.COMENTARIO = this.getView().byId("idComentarioPesajeF").getValue();
						llaveOrdenPeso.TICKET = this.getView().byId("idTicketPesada3").getValue();
						llaveOrdenPeso.ERNAM = ordeIngSeleccionado[0].ERNAM;
						llaveOrdenPeso.ERDAT = ordeIngSeleccionado[0].ERDAT;
						llaveOrdenPeso.ERZET = ordeIngSeleccionado[0].ERZET;
						llaveOrdenPeso.AENAM = "";
						llaveOrdenPeso.AEDAT = "";
						llaveOrdenPeso.AEZET = "";
						if (this.tipoPesada === "INICIO") {
							var ID = "PESINCR";
							if (this.idSeccionSAP === "2") {
								llaveOrdenPeso.CANTIDAD_JABAS = "";
							} else {
								llaveOrdenPeso.CANTIDAD_JABAS = parseInt(this.getView().byId("idStepPesadoF").getValue().toString()).toString();
							}
							llaveOrdenPeso.PESO_AVE = parseFloat(this.getView().byId("idPesoPesadoF").getValue()).toFixed(2);
						} else if (this.tipoPesada === "FINAL") {

							//PESFICECR
							if (this.idSeccionSAP === "2") {
								var ID = "PESFICECR";
								llaveOrdenPeso.CANTIDAD_JABAS = "";
							} else {
								var ID = "PESFICR";
								llaveOrdenPeso.JABAS_VACIAS = parseInt(this.getView().byId("idStepPesadoF").getValue().toString()).toString();
								llaveOrdenPeso.UNIDADES = parseInt(this.getView().byId("idUnidadessF").getValue().toString()).toString();
								var itemSeleccionado = this.getView().byId("idIncidenciaF").getSelectedItem();
								if (itemSeleccionado === null || itemSeleccionado === undefined || itemSeleccionado === "") {
									llaveOrdenPeso.ID_INCI = "";
								} else {
									llaveOrdenPeso.ID_INCI = this.getView().byId("idIncidenciaF").getSelectedItem().getKey();
								}

							}
							llaveOrdenPeso.PESO = parseFloat(this.getView().byId("idPesoPesadoF").getValue()).toFixed(2);
						} else {
							var ID = "PESREFCECR";
							if (this.idSeccionSAP === "2") {
								llaveOrdenPeso.CANTIDAD_JABAS = "";
							} else {
								llaveOrdenPeso.JABAS_VACIAS = parseInt(this.getView().byId("idStepPesadoF").getValue().toString()).toString();
							}
							llaveOrdenPeso.PESO = parseFloat(this.getView().byId("idPesoPesadoF").getValue()).toFixed(2);
						}
						var ITAB = [];
						ITAB.push(llaveOrdenPeso);
						console.log(ITAB);
						ITAB = JSON.stringify(ITAB);
						if (this.tipoPesada === "INICIO") {
							var ID = "PESINMO";
						} else {
							var ID = "PESFIMO";
						}
						var texto = "/DEV/sap/bc/zsd_sist_desp/" + ID + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null +
							"/" + null +
							"/" + null + "/" + null;
						$.ajax(texto, {
							type: 'GET',
							async: false,
							beforeSend: function (xhr) {
								xhr.setRequestHeader("X-CSRF-Token", "Fetch");
							},
							complete: function (xhr) {
								var token = xhr.getResponseHeader("X-CSRF-Token");
								$.ajax(texto, {
									type: 'POST',
									data: ITAB,
									beforeSend: function (xhr) {
										xhr.setRequestHeader('X-CSRF-Token', token);

									},
									success: function (response) {
										try {
											var llave = {};
											var vector = [];
											for (var r = 0; r < response.ITAB.length; r++) {
												llave = {};
												if (response.ITAB[r].MSGTYP === "S") {
													llave.type = "Success";
													llave.title = "Mensaje de éxito";
												} else if (response.ITAB[r].MSGTYP === "W") {
													llave.type = "Warning";
													llave.title = "Mensaje de alerta";
												} else {
													llave.type = "Error";
													llave.title = "Mensaje de error";
												}
												llave.id = response.ITAB[r].ID;
												llave.subtitle = response.ITAB[r].MSG;
												vector.push(llave);
											}
											model.setProperty("/ERRORES2", vector);
											sap.ui.core.BusyIndicator.hide();
											this.handleMessageViewPress("PESAJE");

										} catch (err) {
											console.log(err);
											var dialog2 = new sap.m.Dialog({
												title: 'Éxito',
												type: 'Message',
												state: 'Success',
												content: new sap.m.Text({
													text: "Se editó el Pesaje (" + llaveOrdenPeso.ID + ") con éxito."
												}),
												beginButton: new sap.m.Button({
													text: 'Aceptar',
													press: function () {
														this.getView().byId("idTablePesada").getBinding("rows").refresh(true);
														if (this.tipoPesada === "INICIO") {
															this.pressGo("detailPesadaFinal");
														} else {
															this.pressGo("detailPesadaFinal");
														}
														// this.getSplitAppObj().to(this.createId(""));
														//this.busqueda(true);
														dialog2.close();
													}.bind(this)
												}),
												afterClose: function () {
													dialog2.destroy();
												}
											});
											dialog2.open();
										}
										this.getView().setBusy(false);
										this.getView().byId("idGuardarPesoF").setEnabled(true);
									}.bind(this),
									error: function (response) {
										this.generarMensajeError2(response);
										this.getView().setBusy(false);
										this.getView().byId("idGuardarPesoF").setEnabled(true);
									}.bind(this)
								});
							}.bind(this),
							success: function (response) { },
							error: function (response) {
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
								this.getView().byId("idGuardarPesoF").setEnabled(true);
							}.bind(this)
						});
					} else {
						var dialog = new sap.m.Dialog({
							title: "Alerta",
							type: "Message",
							icon: "sap-icon://away",
							state: "Warning",
							content: new sap.m.Text({
								text: "La hora de ingreso debe ser menor o igual a la hora de salida."

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();
								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});
						this.getView().byId("idGuardarPesoF").setEnabled(true);
						this.getView().setBusy(false);
						dialog.open();
					}
				} else {
					this.getView().byId("idGuardarPesoF").setEnabled(true);
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere ingresar/seleccionar todos los campos."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}
			},
			btnEditarLavadoGuardar: function (evt) {
				this.getView().setBusy(true);
				this.getView().byId("idGuardarLavado2").setEnabled(false);
				var canContinue = true;
				var inputs = [
					this.getView().byId("DTP52"),
					this.getView().byId("DTP62"),
					this.getView().byId("DTP72"),
					this.getView().byId("DTP82")
				];
				var fechas2 = [
					this.getView().byId("DTP52"),
					this.getView().byId("DTP62"),
					this.getView().byId("DTP72"),
					this.getView().byId("DTP82")
				];
				var selects = [
					this.getView().byId("idComboUbicacionLav2")
				];
				if (this.idSeccionSAP !== "2" && this.idSeccionSAP !== "3") {
					inputs.push(this.getView().byId("idJabasE"));
				}
				jQuery.each(inputs, function (i, input) {
					if (!input.getValue()) {
						input.setValueState("Error");
						canContinue = false;
					} else {
						input.setValueState("None");
					}
				});
				jQuery.each(fechas2, function (i, fecha) {
					var fechaValor = fecha.getValue();
					fechaValor = fechaValor.split(" - ");
					if (fechaValor.length === 2) {
						var RegExpression = /[0-9]|\./;
						if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
							fecha.setValueState("Error");
							canContinue = false;
						} else {
							if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
								fecha.setValueState("None");
							} else {
								fecha.setValueState("Error");
								canContinue = false;
							}
						}
					} else {
						fecha.setValueState("Error");
						canContinue = false;
					}
				});
				jQuery.each(selects, function (i, select) {
					if (!select.getSelectedItem()) {
						select.setValueState("Error");
						canContinue = false;
					} else {
						select.setValueState("None");
					}
				});
				if (canContinue) {
					var fehca01 = this.getView().byId("DTP52").getDateValue();
					var fehca02 = this.getView().byId("DTP62").getDateValue();

					var proc01 = this.getView().byId("DTP72").getDateValue();
					var proc02 = this.getView().byId("DTP82").getDateValue();
					if (fehca01 > fehca02 || proc01 > proc02) {
						canContinue = false;
					}
					if (canContinue) {
						var model = this.getView().getModel();

						var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
						var llaveOrdenPeso = {};
						llaveOrdenPeso.AEDAT = ordeIngSeleccionado[0].AEDAT;
						llaveOrdenPeso.AENAM = ordeIngSeleccionado[0].AENAM;
						llaveOrdenPeso.AEZET = ordeIngSeleccionado[0].AEZET;
						var fechaIngreso = this.getView().byId("DTP52").getValue();
						var fechaIngresoSplit = fechaIngreso.split(" - ");
						var fechaSalida = this.getView().byId("DTP62").getValue();
						var fechaSalidaSplit = fechaSalida.split(" - ");
						var fechaFin = this.getView().byId("DTP82").getValue();
						var fechaFinSplit = fechaFin.split(" - ");
						var fechaInicio = this.getView().byId("DTP72").getValue();
						var fechaInicioSplit = fechaInicio.split(" - ");
						llaveOrdenPeso.CANTIDAD_JABAS = ordeIngSeleccionado[0].CANTIDAD_JABAS;
						llaveOrdenPeso.CARRETA = ordeIngSeleccionado[0].CARRETA;
						llaveOrdenPeso.COMENTARIO = this.getView().byId("idComentarioLavado2").getValue();
						llaveOrdenPeso.CONDUCTOR = ordeIngSeleccionado[0].CONDUCTOR;
						llaveOrdenPeso.DESC_ESTADO = ordeIngSeleccionado[0].DESC_ESTADO;
						llaveOrdenPeso.DES_UBI = ordeIngSeleccionado[0].DES_UBI;
						llaveOrdenPeso.ERDAT = ordeIngSeleccionado[0].ERDAT;
						llaveOrdenPeso.ERNAM = ordeIngSeleccionado[0].ERNAM;
						llaveOrdenPeso.ERZET = ordeIngSeleccionado[0].ERZET;
						llaveOrdenPeso.ESTADO = ordeIngSeleccionado[0].ESTADO;
						llaveOrdenPeso.FEC_FIN = fechaFinSplit[1];
						llaveOrdenPeso.FEC_INGRESO = fechaIngresoSplit[1];
						llaveOrdenPeso.FEC_INICIO = fechaInicioSplit[1];
						llaveOrdenPeso.FEC_SALIDA = fechaSalidaSplit[1];
						if (this.idSeccionSAP !== "2" && this.idSeccionSAP !== "3") {
							llaveOrdenPeso.CANTIDAD_JABAS = this.getView().byId("idJabasE").getValue();
						}
						llaveOrdenPeso.HOR_FIN = fechaFinSplit[0];
						llaveOrdenPeso.HOR_INGRESO = fechaIngresoSplit[0];
						llaveOrdenPeso.HOR_INICIO = fechaInicioSplit[0];
						llaveOrdenPeso.HOR_SALIDA = fechaSalidaSplit[0];
						llaveOrdenPeso.TICKET = this.getView().byId("idTicketLavado2").getValue();
						llaveOrdenPeso.ID = ordeIngSeleccionado[0].ID;
						//	llaveOrdenPeso.ID_UBI = ordeIngSeleccionado[0].ID_UBI;
						llaveOrdenPeso.ID_UBI = this.getView().byId("idComboUbicacionLav2").getSelectedItem().getKey();
						llaveOrdenPeso.KUNNR = ordeIngSeleccionado[0].KUNNR;
						llaveOrdenPeso.NAME1 = ordeIngSeleccionado[0].NAME1;
						llaveOrdenPeso.NAME_CONDUC = ordeIngSeleccionado[0].NAME_CONDUC;
						llaveOrdenPeso.NAME_TRANSP = ordeIngSeleccionado[0].NAME_TRANSP;
						llaveOrdenPeso.PESO_AVE = ordeIngSeleccionado[0].PESO_AVE;
						llaveOrdenPeso.TRANSPORTISTA = ordeIngSeleccionado[0].TRANSPORTISTA;
						llaveOrdenPeso.VEHICULO = ordeIngSeleccionado[0].VEHICULO;

						var ITAB = [];
						ITAB.push(llaveOrdenPeso);
						console.log(ITAB);
						ITAB = JSON.stringify(ITAB);

						var texto = "/DEV/sap/bc/zsd_sist_desp/LAVMO/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + null + "/" + null + "/" +
							null + "/" +
							null + "/" + null;
						$.ajax(texto, {
							type: 'GET',
							async: false,
							beforeSend: function (xhr) {
								xhr.setRequestHeader("X-CSRF-Token", "Fetch");
							},
							complete: function (xhr) {
								var token = xhr.getResponseHeader("X-CSRF-Token");
								$.ajax(texto, {
									type: 'POST',
									data: ITAB,
									beforeSend: function (xhr) {
										xhr.setRequestHeader('X-CSRF-Token', token);

									},
									success: function (response) {
										try {
											var llave = {};
											var vector = [];
											for (var r = 0; r < response.ITAB.length; r++) {
												llave = {};
												if (response.ITAB[r].MSGTYP === "S") {
													llave.type = "Success";
													llave.title = "Mensaje de éxito";
												} else if (response.ITAB[r].MSGTYP === "W") {
													llave.type = "Warning";
													llave.title = "Mensaje de alerta";
												} else {
													llave.type = "Error";
													llave.title = "Mensaje de error";
												}
												llave.id = response.ITAB[r].ID;
												llave.subtitle = response.ITAB[r].MSG;
												vector.push(llave);
											}
											model.setProperty("/ERRORES2", vector);
											sap.ui.core.BusyIndicator.hide();
											this.handleMessageViewPress("LAVADO");

										} catch (err) {
											console.log(err);
											var dialog2 = new sap.m.Dialog({
												title: 'Éxito',
												type: 'Message',
												state: 'Success',
												content: new sap.m.Text({
													text: "Se editó el Lavado (" + llaveOrdenPeso.ID + ") con éxito."
												}),
												beginButton: new sap.m.Button({
													text: 'Aceptar',
													press: function () {
														this.pressGo("detailLavado");
														// this.getSplitAppObj().to(this.createId(""));
														//this.busqueda(true);
														dialog2.close();
													}.bind(this)
												}),
												afterClose: function () {
													dialog2.destroy();
												}
											});
											dialog2.open();
										}
										this.getView().setBusy(false);
										this.getView().byId("idGuardarLavado2").setEnabled(true);
									}.bind(this),
									error: function (response) {
										this.generarMensajeError2(response);
										this.getView().setBusy(false);
										this.getView().byId("idGuardarLavado2").setEnabled(true);
									}.bind(this)
								});
							}.bind(this),
							success: function (response) { },
							error: function (response) {
								this.generarMensajeError2(response);
								this.getView().setBusy(false);
								this.getView().byId("idGuardarLavado2").setEnabled(true);
							}.bind(this)
						});
					} else {
						var dialog = new sap.m.Dialog({
							title: "Alerta",
							type: "Message",
							icon: "sap-icon://away",
							state: "Warning",
							content: new sap.m.Text({
								text: "La fecha/hora de ingreso debe ser menor o igual a la fecha/hora de salida."

							}),
							beginButton: new sap.m.Button({
								text: "Aceptar",
								type: "Emphasized",
								press: function () {
									dialog.close();
								}
							}),
							afterClose: function () {
								dialog.destroy();
							}
						});
						this.getView().byId("idGuardarLavado2").setEnabled(true);
						this.getView().setBusy(false);
						dialog.open();
					}
				} else {
					this.getView().byId("idGuardarLavado2").setEnabled(true);
					var dialog = new sap.m.Dialog({
						title: "Alerta",
						type: "Message",
						state: "Warning",
						content: new sap.m.Text({
							text: "Se requiere seleccionar todos los campos."

						}),
						beginButton: new sap.m.Button({
							text: "Aceptar",
							type: "Emphasized",
							press: function () {
								dialog.close();
								dialog.destroy();

							}
						}),
						afterClose: function () {
							dialog.destroy();
						}
					});

					dialog.open();
					this.getView().setBusy(false);
				}
			},
			pressSynchro: function () {
				this.getView().byId("idTableOrdenes").getBinding("rows").refresh(true);
				sap.m.MessageToast.show("Se realizó la sincronización con éxito.");
			},
			onBeforeRendering: function () {
				console.log('onbeforerendering');
				var oModel = this.getView().getModel();
				let indicadorMaestro = oModel.getProperty("/indicadorBuscarMaestro");
				if (!indicadorMaestro) {
					$.ajax({
						type: "GET",
						async: false,
						url: "/Capblrdsd/mydb/obtUser",
						headers: {
							ContentType: 'application/json',
							Accept: 'application/json',
							cache: false,
							'X-CSRF-Token': 'Fetch'
						},
						success: function (result, textStatus, request) {

							console.log('result onBeforeRendering'); console.log(result);
							var v_token = request.getResponseHeader('X-CSRF-Token');
							console.log('v_token', v_token);

							oModel.setProperty("/token", v_token);

							oModel.setProperty("/usuario", result.value[0].Resp);
							oModel.setProperty("/usuarioLogin", result.value[0].Resp);
							//if(result.value[0].Resp == "jclira@rivercon.com"){
							//	oModel.setProperty("/usuario","80000069");
							//	oModel.setProperty("/usuarioLogin","80000069");
							//}
							//else {
							//	oModel.setProperty("/usuario",result.value[0].Resp);
							//	oModel.setProperty("/usuarioLogin",result.value[0].Resp);
							//}


							// if(result.value[0].email=="pmsap@corpmontana.com" || result.value[0].email=="P000002") { 
							//     oModel.setProperty("/mandante","110");
							// }
							// else {
							oModel.setProperty("/mandante", "120");
							// }

						}.bind(this),
						error: function (error) {
							console.log(error);
							console.log("Seteando mandante por defecto");
							oModel.setProperty("/mandante", "110");
							oModel.setProperty("/token", "E");
							oModel.setProperty("/usuario", "E");
						}.bind(this),
					});
				}
			},
			onAfterRendering: function (oEvent) {
				/*	var datapicker = this.getView().byId("pickerDespacho1");
					datapicker.setModel(sap.ui.getCore().getModel("data"));*/
				this.getView().byId("idTableOIOrigen").setSelectionMode("None");
				this.getView().byId("idTableOIOrigen").setSelectionBehavior("Row");
				this.getView().byId("idTableOIOrigen2").setSelectionMode("None");
				this.getView().byId("idTableOIOrigen2").setSelectionBehavior("Row");
				this.getView().byId("idOrdenIngresoSeleccionado5Edit").setSelectionMode("None");
				this.getView().byId("idOrdenIngresoSeleccionado5Edit").setSelectionBehavior("Row");

				this.getView().byId("idTableOIBusq01").setSelectionMode("None");
				this.getView().byId("idTableOIBusq01").setSelectionBehavior("Row");
				this.getView().byId("idTableOIBusq03").setSelectionMode("None");
				this.getView().byId("idTableOIBusq03").setSelectionBehavior("Row");
				this.getView().byId("idTablePesada").setSelectionMode("Single");
				this.getView().byId("idTablePesada").setSelectionBehavior("RowOnly");

				this.getView().byId("idOrdenIngresoSeleccionadoEditJ").setSelectionMode("None");
				this.getView().byId("idOrdenIngresoSeleccionadoEditJ").setSelectionBehavior("Row");
				this.getView().byId("idTablaJabaGranjaJaba01").setSelectionMode("Single");
				this.getView().byId("idTablaJabaGranjaJaba01").setSelectionBehavior("RowOnly");
				this.getView().byId("idOrdenIngresoSeleccionadoGranjaJaba01").setSelectionMode("None");
				this.getView().byId("idOrdenIngresoSeleccionadoGranjaJaba01").setSelectionBehavior("Row");
				this.getView().byId("idOrdenIngresoSeleccionadoGranjaCaptura").setSelectionMode("None");
				this.getView().byId("idOrdenIngresoSeleccionadoGranjaCaptura").setSelectionBehavior("Row");
				this.getView().byId("idTableJabaAgregarJaba01").setSelectionMode("None");
				this.getView().byId("idTableJabaAgregarJaba01").setSelectionBehavior("Row");

				this.getView().byId("idOrdenIngresoSeleccionado").setSelectionMode("Single");
				this.getView().byId("idOrdenIngresoSeleccionado").setSelectionBehavior("RowOnly");
				this.getView().byId("idOrdenIngresoSeleccionado5").setSelectionMode("Single");
				this.getView().byId("idOrdenIngresoSeleccionado5").setSelectionBehavior("RowOnly");
				this.getView().byId("idOrdenIngresoSeleccionado2").setSelectionMode("Single");
				this.getView().byId("idOrdenIngresoSeleccionado2").setSelectionBehavior("RowOnly");
				this.getView().byId("idTableLavado").setSelectionMode("Single");
				this.getView().byId("idTableLavado").setSelectionBehavior("RowOnly");
				this.getView().byId("idTableAtrapado").setSelectionMode("Single");
				this.getView().byId("idTableAtrapado").setSelectionBehavior("RowOnly");
				this.getView().byId("idTableAtrapado2").setSelectionMode("Single");
				this.getView().byId("idTableAtrapado2").setSelectionBehavior("RowOnly");
				this.getView().byId("idOrdenIngresoSeleccionado3").setSelectionMode("Single");
				this.getView().byId("idOrdenIngresoSeleccionado3").setSelectionBehavior("RowOnly");

				this.getView().byId("idOrdenIngresoSeleccionadoGranja").setSelectionMode("None");
				this.getView().byId("idOrdenIngresoSeleccionadoGranja").setSelectionBehavior("RowOnly");
				this.getView().byId("idOrdenIngresoSeleccionadoGranja2").setSelectionMode("None");
				this.getView().byId("idOrdenIngresoSeleccionadoGranja2").setSelectionBehavior("RowOnly");
				this.getView().byId("idTableJabaAgregar").setSelectionMode("None");
				this.getView().byId("idTableJabaAgregar").setSelectionBehavior("RowOnly");
				this.getView().byId("idOrdenIngresoSeleccionadoF").setSelectionMode("None");
				this.getView().byId("idOrdenIngresoSeleccionadoF").setSelectionBehavior("RowOnly");

				this.getView().byId("idOrdenIngresoSeleccionadoGranjaJ").setSelectionMode("None");
				this.getView().byId("idOrdenIngresoSeleccionadoGranjaJ").setSelectionBehavior("RowOnly");
				this.getView().byId("idOrdenIngresoSeleccionadoJ").setSelectionMode("None");
				this.getView().byId("idOrdenIngresoSeleccionadoJ").setSelectionBehavior("RowOnly");
				this.getView().byId("idTablaJabaGranja").setSelectionMode("Single");
				this.getView().byId("idTablaJabaGranja").setSelectionBehavior("RowOnly");

				this.getView().byId("idTableAtrapadoAgregar").setSelectionMode("None");
				this.getView().byId("idTableAtrapadoAgregar").setSelectionBehavior("RowOnly");
				this.getView().byId("idTableCapturaAgregar").setSelectionMode("None");
				this.getView().byId("idTableCapturaAgregar").setSelectionBehavior("RowOnly");
				this.getView().byId("idOrdenIngresoSeleccionadoA").setSelectionMode("None");
				this.getView().byId("idOrdenIngresoSeleccionadoA").setSelectionBehavior("RowOnly");
				this.getView().byId("idOrdenIngresoSeleccionadoC").setSelectionMode("None");
				this.getView().byId("idOrdenIngresoSeleccionadoC").setSelectionBehavior("RowOnly");
				this.getView().byId("idOrdenIngresoSeleccionadoC2").setSelectionMode("None");
				this.getView().byId("idOrdenIngresoSeleccionadoC2").setSelectionBehavior("RowOnly");
				this.getView().byId("idTablaCapturaGranja2").setSelectionMode("Single");
				this.getView().byId("idTablaCapturaGranja2").setSelectionBehavior("RowOnly");
				this.getView().byId("idOrdenIngresoSeleccionadoGranjaCaptura2").setSelectionMode("None");
				this.getView().byId("idOrdenIngresoSeleccionadoGranjaCaptura2").setSelectionBehavior("RowOnly");
				this.getView().byId("idTableCapturaAgregar2").setSelectionMode("None");
				this.getView().byId("idTableCapturaAgregar2").setSelectionBehavior("RowOnly");
				this.getView().byId("idOrdenIngresoSeleccionado4").setSelectionMode("Single");
				this.getView().byId("idOrdenIngresoSeleccionado4").setSelectionBehavior("RowOnly");
				this.getView().byId("idTableOrdenesIngresoAtrapado").setSelectionMode("Single");
				this.getView().byId("idTableOrdenesIngresoAtrapado").setSelectionBehavior("RowOnly");
				this.getView().byId("idTableOrdenes").setSelectionMode("Single");
				this.getView().byId("idTableOrdenes").setSelectionBehavior("RowOnly");
				this.getView().byId("idTableAtrapadoAgregar2").setSelectionMode("Single");
				this.getView().byId("idTableAtrapadoAgregar2").setSelectionBehavior("RowOnly");
				this.getView().byId("idOrdenIngresoSeleccionadoA2").setSelectionMode("Single");
				this.getView().byId("idOrdenIngresoSeleccionadoA2").setSelectionBehavior("RowOnly");
				this.getView().byId("idTableJabas").setSelectionMode("Single");
				this.getView().byId("idTableJabas").setSelectionBehavior("RowOnly");

				this.getView().byId("idTablaAtrapadoGranja").setSelectionMode("Single");
				this.getView().byId("idTablaAtrapadoGranja").setSelectionBehavior("RowOnly");
				this.getView().byId("idTablaAtrapadoGranja2").setSelectionMode("Single");
				this.getView().byId("idTablaAtrapadoGranja2").setSelectionBehavior("RowOnly");
				this.getView().byId("idTablaCapturaGranja").setSelectionMode("Single");
				this.getView().byId("idTablaCapturaGranja").setSelectionBehavior("RowOnly");
				var oSplitApp = this.getView().byId("SplitAppDemo");
				var oMasterNav = oSplitApp.getAggregation("_navMaster");
				this.getView().byId("DTP3").setDateValue(new Date());
				this.getView().byId("DTP35").setDateValue(new Date());
				this.getView().byId("DTP45").setDateValue(new Date());
				this.getView().byId("DTP4").setDateValue(new Date());
				this.getView().byId("DTP5").setDateValue(new Date());
				this.getView().byId("DTP6").setDateValue(new Date());
				this.getView().byId("DTP7").setDateValue(new Date());
				this.getView().byId("DTP8").setDateValue(new Date());
				this.getView().byId("DTP52").setDateValue(new Date());
				this.getView().byId("DTP62").setDateValue(new Date());
				this.getView().byId("DTP72").setDateValue(new Date());
				this.getView().byId("DTP82").setDateValue(new Date());
				// this.getView().byId("DTPATR2").setDateValue(new Date());
				// this.getView().byId("DTPATR1").setDateValue(new Date());
				this.getView().byId("DTPATR3").setDateValue(new Date());
				this.getView().byId("DTPATR4").setDateValue(new Date());
				this.getView().byId("DTPATR3C").setDateValue(new Date());
				this.getView().byId("DTPATR4C").setDateValue(new Date());
				this.getView().byId("DTPATR3C2").setDateValue(new Date());
				this.getView().byId("DTPATR4C2").setDateValue(new Date());

				this.getView().byId("DTPGranja1").setDateValue(new Date());
				this.getView().byId("DTPGranjaCap").setDateValue(new Date());
				this.getView().byId("pickerIngresoA").setDateValue(new Date());
				oMasterNav.setVisible(false);

				var inputs = [
					this.getView().byId("idPesoPromH2"),
					this.getView().byId("idPesoPromM2"),
					this.getView().byId("idPolloJabaMacho2"),
					this.getView().byId("idPolloJabaHembra2"),
					this.getView().byId("idCantJabaHembra2"),
					this.getView().byId("idCantCerdos2"),
					this.getView().byId("idPesoPromHJ01"),
					this.getView().byId("idCantJabaMacho2Crear01"),
					this.getView().byId("idPolloJabaMacho2Crear01"),
					this.getView().byId("idPesoPromJaba01"),
					this.getView().byId("idPesoPromHJ"),
					this.getView().byId("idCantJabaMacho2Crear"),
					this.getView().byId("idPolloJabaMacho2Crear"),
					this.getView().byId("idPesoPromJaba"),
					this.getView().byId("idPesoPromH"),
					this.getView().byId("idPesoPromM"),
					this.getView().byId("idPolloJabaHembra"),
					this.getView().byId("idPolloJabaMacho"),
					this.getView().byId("idCantJabaMacho"),
					this.getView().byId("idCantJabaHembra"),
					this.getView().byId("idCantCerdos"),
					this.getView().byId("idPesoReferencialCerdo"),
					this.getView().byId("idStepPesadoF"),

					this.getView().byId("idUnidadessF"),
					this.getView().byId("idPesoPesadoF"),
					this.getView().byId("idStepPesado2"),
					this.getView().byId("idPesoPesado2"),
					this.getView().byId("idPesoPesado5"),
					this.getView().byId("idStepPesado"),
					this.getView().byId("idUnidadess"),
					this.getView().byId("idPesoPesado"),
					this.getView().byId("idCantJabaCap"),
					this.getView().byId("idPesoPromMCap"),
					this.getView().byId("idPolloJabaCap"),
					this.getView().byId("idPolloJabaCap2"),
					this.getView().byId("idCantJabaCap2"),
					this.getView().byId("idPesoPromMCap2"),
				];
				jQuery.each(inputs, function (i, input) {
					var id = input.getId();
					input.onclick = function (oEvent) {
						jQuery.sap.delayedCall(100, null, function () {
							input.selectText(0, 99);
						}.bind(this));
					}.bind(this)
				}.bind(this));

				var i = "VALACC"
				var a = "/DEV/sap/bc/zsd_sist_desp/" + i + "/" + null + "/" + null + "/" + null + "/" + null + "/" +
					null + "/" + null + "/" + null;
				console.log(a);
				var s = this.funcionAjax(a);
				console.log(s);
				if (s.estado === "Exito") {
					var vectorITAB = s.contenido.ITAB;
					for (var i = 0; i < vectorITAB.length; i++) {
						if (vectorITAB[i].PROCESO === "1") {
							this.getView().byId("idPagePollo").setVisible(true);
							this.getView().byId("idButtonPollo").setVisible(true);
						} else if (vectorITAB[i].PROCESO === "2") {
							this.getView().byId("idPageCerdo").setVisible(true);
							this.getView().byId("idButtonCerdo").setVisible(true);
						} else if (vectorITAB[i].PROCESO === "3") {
							this.getView().byId("idPageGallina").setVisible(true);
							this.getView().byId("idButtonGallina").setVisible(true);
						} else if (vectorITAB[i].PROCESO === "4") {
							this.getView().byId("idPagePavo").setVisible(true);
							this.getView().byId("idButtonPavo").setVisible(true);
						} else if (vectorITAB[i].PROCESO === "5") {
							this.getView().byId("idPageInsumo").setVisible(true);
							this.getView().byId("idButtonInsumo").setVisible(true);
						}
					}
					console.log(s);
				} else if (s.estado === "Error") {
					this.generarMensajeError2(s);
					/* this.getView().byId("idPageInsumo").setVisible(true); */ //MM-20250717-0053-MEJORA-QUITAR
				} else {
					this.generarMensajeError2(s);
				}

			},
			evtNumberDecimal3: function (evt) {
				var valor = evt.getSource();
				var value = valor.getValue();
				var valor2 = value.replace(/[^0-9.]/g, '');
				var valorSplit = valor2.split(".");
				if (valorSplit.length === 3) {
					valor2 = valor2.substring(0, valor2.length - 1);
				}
				else if (valorSplit.length === 2) {
					if (valorSplit[1].length > 3) {
						valor2 = parseFloat(valor2.toString()).toFixed(3);
					}
				}
				if (valor2.charAt(0) === "." || valor2.charAt(valor2.length - 1) === ".") {
					this.getView().byId("idPesoReferencialCerdo").setValueState("Error");
				} else {
					this.getView().byId("idPesoReferencialCerdo").setValueState("None");
				}
				console.log(valor2);
				valor.setValue(valor2);
			},

			estadoOrdenIngreso: function (bAvailable) {
				if (bAvailable === "2" || bAvailable === "5" || bAvailable === "6") {
					return "Error";
				} else if (bAvailable === "1") {
					return "Success";
				} else if (bAvailable === "3") {
					return "Warning";
				} else {
					return "Information";
				}
			},
			habilitarBotonAtrapado: function (documento) {
				if (documento === null || documento === undefined) {
					return false;
				} else {
					if (documento === "") {
						return true;
					} else {
						return false;
					}
				}

			},
			formatAvailableToObjectState: function (bAvailable) {
				if (bAvailable === "PENDIENTE") {
					return "Error";
				} else if (bAvailable === "ACEPTADO") {
					return "Success";
				} else if (bAvailable === "EN PROCESO") {
					return "Warning";
				} else {
					return "None";
				}
			},
			pressCierrePesadoFinal: function (e) {
				this.getView().setBusy(true);
				var model = this.getView().getModel();
				var objetoEvt = e.getSource().getBindingContext().getObject();
				console.log(objetoEvt);
				var id = parseInt(objetoEvt.ID.toString());
				var texto = "/DEV/sap/bc/zsd_sist_desp/PESFICI/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + id + "/" + null + "/" +
					null +
					"/" + null + "/" + null;
				console.log(texto);
				$.ajax(texto, {
					type: 'GET',
					async: false,
					beforeSend: function (xhr) {
						xhr.setRequestHeader("X-CSRF-Token", "Fetch");
					},
					success: function (response) {
						console.log(response);
						console.log(response.ITAB[0].PESADA_INICIAL);
						var oDialogInsOrdenIngreso = new sap.m.Dialog("idDialogInsOrdenIngreso", {
							title: "Cierre de pesado final",
							contentWidth: "400px",
							draggable: true,
							resizable: true,
							icon: "sap-icon://inspect-down",
							type: "Message",
							content: [
								new sap.m.Label({
									text: "Orden de ingreso:",
									width: "48%"
								}),
								new sap.m.Label({
									text: "",
									width: "4%"
								}),
								new sap.m.Label({
									text: id.toString(),
									width: "48%"
								}),
								new sap.m.Label({
									text: "Pesado inicial (KG):",
									width: "48%"
								}),
								new sap.m.Label({
									text: "",
									width: "4%"
								}),
								new sap.m.Label({
									text: response.ITAB[0].PESADA_INICIAL.toString(),
									width: "48%"
								}),
								new sap.m.Label({
									text: "Pesado final (KG):",
									width: "48%"
								}),
								new sap.m.Label({
									text: "",
									width: "4%"
								}),
								new sap.m.Label({
									text: response.ITAB[0].PESADA_FINAL.toString(),
									width: "48%"
								}),
								new sap.m.Label({
									text: "",
									width: "100%"
								}),
								new sap.m.Label({
									text: "¿Seguro que desea cerrar la pesada final actual?",
									design: "Bold",
									wrapping: true,
									width: "100%"
								})

								// new sap.m.Label({
								// 	text: "Fecha/Hora Salida:",
								// 	width: "48%"
								// }),
								// new sap.m.Label({
								// 	text: "",
								// 	width: "4%"
								// }),
								// new sap.m.DateTimePicker({
								// 	width: "48%",
								// 	id: "DTPGranja1",
								// 	valueFormat: "HHmmss - yyyyMMdd",
								// 	displayFormat: "HH:mm - dd/MM/yyyy",
								// 	dateValue: new Date()
								// }),
								// new sap.m.Label({
								// 	text: "Precinto:",
								// 	width: "48%"
								// }),
								// new sap.m.Label({
								// 	text: "",
								// 	width: "4%"
								// }),
								// new sap.m.TextArea({
								// 	id: "idPrecinto",
								// 	width: "48%",
								// 	rows: 4,
								// 	placeholder: "Ingrese Precinto (Opcional) ... ",
								// 	maxLength: 250
								// })
							],
							beginButton: new sap.m.Button("btnOIGuardar", {
								icon: "sap-icon://save",
								text: "Cerrar pesada final",
								visible: true,
								press: function () {

									oDialogInsOrdenIngreso.setBusy(true);
									// var precinto = sap.ui.getCore().byId("idPrecinto").getValue();
									// if (precinto === "") {
									// 	precinto = "''";
									// }
									// var fechaSalida = sap.ui.getCore().byId("DTPGranja1").getValue();
									// var fechaSalidaSplit = fechaSalida.split(" - ");
									// var FEC_SALIDA = fechaSalidaSplit[1];
									// var HORA_SALIDA = fechaSalidaSplit[0];
									var texto = "/DEV/sap/bc/zsd_sist_desp/PESFICI/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + id + "/" +
										null + "/" +
										null + "/" +
										null + "/" + null;
									console.log(texto);
									$.ajax(texto, {
										type: 'GET',
										async: false,
										beforeSend: function (xhr) {
											xhr.setRequestHeader("X-CSRF-Token", "Fetch");
										},
										complete: function (xhr) {
											var token = xhr.getResponseHeader("X-CSRF-Token");
											$.ajax(texto, {
												type: 'POST',
												// data: ITAB,
												beforeSend: function (xhr) {
													xhr.setRequestHeader('X-CSRF-Token', token);
												},
												success: function (response) {
													if (this.idSeccionSAP !== "2") {
														try {
															var realizar = false;
															var llave = {};
															var vector = [];
															for (var r = 0; r < response.ITAB.length; r++) {
																llave = {};
																if (response.ITAB[r].MSGTYP === "S") {
																	llave.type = "Success";
																	llave.title = "Mensaje de éxito";
																	realizar = true;
																} else if (response.ITAB[r].MSGTYP === "W") {
																	llave.type = "Warning";
																	llave.title = "Mensaje de alerta";
																} else {
																	llave.type = "Error";
																	llave.title = "Mensaje de error";
																}
																llave.id = response.ITAB[r].ID;
																llave.subtitle = response.ITAB[r].MSG;
																vector.push(llave);
															}
															// oDialogInsOrdenIngreso.setBusy(false);
															// oDialogInsOrdenIngreso.close();
															// model.setProperty("/ERRORES2", vector);
															// this.handleMessageViewPress("CIERREPESFINAL");

															if (realizar) {
																this.getView().setBusy(true);
																if (this.idSeccionSAP === "5") {
																	var i = "PRINTIM"
																} else if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "2") {
																	var i = "PRINTJ"
																} else if (this.idSeccionSAP === "3" && this.idEscenarioSAP === "2") {
																	var i = "PRINTJ"
																} else if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "1") {
																	var i = "PRINTV"
																} else {
																	var i = "PRINTA"
																}
																var a = "/DEV/sap/bc/zsd_sist_desp/" + i + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" +
																	objetoEvt.ID + "/" + objetoEvt.ID_UBI + "/" +
																	null + "/" + null + "/" + null;
																console.log(a);
																var s = this.funcionAjax(a);
																console.log(s);
																llave = {};
																if (s.estado === "Exito") {
																	llave.type = "Success";
																	llave.title = "Mensaje de éxito";
																	llave.id = "00";
																	llave.subtitle = "Se generó correctamente el PDF.";
																	vector.push(llave);
																	oDialogInsOrdenIngreso.setBusy(false);
																	oDialogInsOrdenIngreso.close();
																	console.log(vector);
																	this.PrintPdfBase64(s, null, objetoEvt, vector, "PESFICI2", "CIERREPESFINAL");

																} else if (s.estado === "Error") {
																	llave.type = "Warning";
																	llave.title = "Mensaje de alerta";
																	llave.id = "00";
																	llave.subtitle = "No se pudo generar el PDF.";
																	vector.push(llave);
																	oDialogInsOrdenIngreso.setBusy(false);
																	oDialogInsOrdenIngreso.close();
																	model.setProperty("/ERRORES2", vector);
																	this.handleMessageViewPress("CIERREPESFINAL");
																	this.getView().setBusy(false);
																} else {
																	llave.type = "Error";
																	llave.title = "Mensaje de error";
																	llave.id = "00";
																	llave.subtitle = "No se pudo generar el PDF.";
																	vector.push(llave);
																	oDialogInsOrdenIngreso.setBusy(false);
																	oDialogInsOrdenIngreso.close();
																	model.setProperty("/ERRORES2", vector);
																	this.handleMessageViewPress("CIERREPESFINAL");
																	this.getView().setBusy(false);
																}

															} else {
																oDialogInsOrdenIngreso.setBusy(false);
																oDialogInsOrdenIngreso.close();
																model.setProperty("/ERRORES2", vector);
																this.handleMessageViewPress("CIERREPESFINAL");
															}

														} catch (err) {
															console.log(err);
															var dialog2 = new sap.m.Dialog({
																title: 'Éxito',
																type: 'Message',
																state: 'Success',
																content: new sap.m.Text({
																	text: "Se realizó el cierre de la pesada final con éxito."
																}),
																beginButton: new sap.m.Button({
																	text: 'Aceptar',
																	press: function () {
																		this.busquedaPesadaIncial();
																		//this.busqueda(true);
																		dialog2.close();
																	}.bind(this)
																}),
																afterClose: function () {
																	dialog2.destroy();
																}
															});
															dialog2.open();
														}
													} else {
														var llave = {};
														var vector = [];
														for (var r = 0; r < response.ITAB.length; r++) {
															llave = {};
															if (response.ITAB[r].MSGTYP === "S") {
																llave.type = "Success";
																llave.title = "Mensaje de éxito";
																realizar = true;
															} else if (response.ITAB[r].MSGTYP === "W") {
																llave.type = "Warning";
																llave.title = "Mensaje de alerta";
															} else {
																llave.type = "Error";
																llave.title = "Mensaje de error";
															}
															llave.id = response.ITAB[r].ID;
															llave.subtitle = response.ITAB[r].MSG;
															vector.push(llave);
														}
														model.setProperty("/ERRORES2", vector);
														this.handleMessageViewPress("CIERREPESFINAL");
													}
													oDialogInsOrdenIngreso.setBusy(false);
													oDialogInsOrdenIngreso.close();
												}.bind(this),
												error: function (response) {
													console.log(response);
													this.generarMensajeError2(response);
													oDialogInsOrdenIngreso.setBusy(false);
												}.bind(this)
											});
										}.bind(this),
										success: function (response) {
											console.log(response);
										},
										error: function (response) {
											console.log(response);
										}.bind(this)
									});

								}.bind(this)
							}),
							endButton: new sap.m.Button({
								icon: "sap-icon://cancel",
								text: "Cancelar",
								press: function () {
									oDialogInsOrdenIngreso.close();
								}
							}),
							afterClose: function () {
								oDialogInsOrdenIngreso.destroy();
							}
						});
						oDialogInsOrdenIngreso.open();
						this.getView().setBusy(false);
					}.bind(this),
					error: function (response) {
						this.generarMensajeError2(response);
						this.getView().setBusy(false);
					}.bind(this)
				});

			},
			pressCierrePesadoInsumo: function (e) {
				this.getView().setBusy(true);
				var model = this.getView().getModel();
				var objetoEvt = e.getSource().getBindingContext().getObject();
				console.log(objetoEvt);
				var id = parseInt(objetoEvt.ID.toString());
				var titulo = "";
				if (this.idEscenarioSAP === "6") {
					titulo = "orden de ingreso";
				} else if (this.idEscenarioSAP === "7") {
					titulo = "orden de ingreso";
				}
				var oDialogInsOrdenIngreso = new sap.m.Dialog("idDialogInsOrdenIngreso", {
					title: "Cierre de " + titulo,
					contentWidth: "400px",
					draggable: true,
					resizable: true,
					icon: "sap-icon://inspect-down",
					type: "Message",
					content: [
						new sap.m.Label({
							text: "Orden de ingreso:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							text: id.toString(),
							width: "48%"
						}),
						new sap.m.Label({
							text: "Placa:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							text: objetoEvt.VEHICULO,
							width: "48%"
						}),
						new sap.m.Label({
							text: "Producto:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							text: objetoEvt.PRODUCTO,
							width: "48%"
						}),
						new sap.m.Label({
							text: "Peso (KG):",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							text: objetoEvt.PESO,
							width: "48%"
						}),
						new sap.m.Label({
							text: "¿Seguro que desea cerrar la " + titulo + " actual?",
							design: "Bold",
							wrapping: true,
							width: "100%"
						})
					],
					beginButton: new sap.m.Button("btnOIGuardar", {
						icon: "sap-icon://save",
						text: "Cerrar " + titulo,
						visible: true,
						press: function () {

							oDialogInsOrdenIngreso.setBusy(true);
							// var precinto = sap.ui.getCore().byId("idPrecinto").getValue();
							// if (precinto === "") {
							// 	precinto = "''";
							// }
							// var fechaSalida = sap.ui.getCore().byId("DTPGranja1").getValue();
							// var fechaSalidaSplit = fechaSalida.split(" - ");
							// var FEC_SALIDA = fechaSalidaSplit[1];
							// var HORA_SALIDA = fechaSalidaSplit[0];
							var texto = "/DEV/sap/bc/zsd_sist_desp/PESIMCI/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + id + "/" +
								null + "/" +
								null + "/" +
								null + "/" + null;
							console.log(texto);
							$.ajax(texto, {
								type: 'GET',
								async: false,
								beforeSend: function (xhr) {
									xhr.setRequestHeader("X-CSRF-Token", "Fetch");
								},
								complete: function (xhr) {
									var token = xhr.getResponseHeader("X-CSRF-Token");
									$.ajax(texto, {
										type: 'POST',
										// data: ITAB,
										beforeSend: function (xhr) {
											xhr.setRequestHeader('X-CSRF-Token', token);
										},
										success: function (response) {
											try {
												var realizar = false;
												var llave = {};
												var vector = [];
												for (var r = 0; r < response.ITAB.length; r++) {
													llave = {};
													if (response.ITAB[r].MSGTYP === "S") {
														llave.type = "Success";
														llave.title = "Mensaje de éxito";
														realizar = true;
													} else if (response.ITAB[r].MSGTYP === "W") {
														llave.type = "Warning";
														llave.title = "Mensaje de alerta";
													} else {
														llave.type = "Error";
														llave.title = "Mensaje de error";
													}
													llave.id = response.ITAB[r].ID;
													llave.subtitle = response.ITAB[r].MSG;
													vector.push(llave);
												}
												// oDialogInsOrdenIngreso.setBusy(false);
												// oDialogInsOrdenIngreso.close();
												// model.setProperty("/ERRORES2", vector);
												// this.handleMessageViewPress("CIERREPESFINAL");

												if (realizar) {
													this.getView().setBusy(true);
													if (this.idSeccionSAP === "5") {
														var i = "PRINTIM"
													} else if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "2") {
														var i = "PRINTJ"
													} else if (this.idSeccionSAP === "3" && this.idEscenarioSAP === "2") {
														var i = "PRINTJ"
													} else if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "1") {
														var i = "PRINTV"
													} else {
														var i = "PRINTA"
													}
													var a = "/DEV/sap/bc/zsd_sist_desp/" + i + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" +
														objetoEvt.ID + "/" + objetoEvt.ID_UBI + "/" +
														null + "/" + null + "/" + null;
													console.log(a);
													var s = this.funcionAjax(a);
													console.log(s);
													llave = {};
													if (s.estado === "Exito") {
														llave.type = "Success";
														llave.title = "Mensaje de éxito";
														llave.id = "00";
														llave.subtitle = "Se generó correctamente el PDF.";
														vector.push(llave);
														oDialogInsOrdenIngreso.setBusy(false);
														oDialogInsOrdenIngreso.close();
														console.log(vector);
														this.PrintPdfBase64(s, null, objetoEvt, vector, "PESIMCI", "CIERREINSUMO");

													} else if (s.estado === "Error") {
														llave.type = "Warning";
														llave.title = "Mensaje de alerta";
														llave.id = "00";
														llave.subtitle = "No se pudo generar el PDF.";
														vector.push(llave);
														oDialogInsOrdenIngreso.setBusy(false);
														oDialogInsOrdenIngreso.close();
														model.setProperty("/ERRORES2", vector);
														this.handleMessageViewPress("CIERREINSUMO");
														this.getView().setBusy(false);
													} else {
														llave.type = "Error";
														llave.title = "Mensaje de error";
														llave.id = "00";
														llave.subtitle = "No se pudo generar el PDF.";
														vector.push(llave);
														oDialogInsOrdenIngreso.setBusy(false);
														oDialogInsOrdenIngreso.close();
														model.setProperty("/ERRORES2", vector);
														this.handleMessageViewPress("CIERREINSUMO");
														this.getView().setBusy(false);
													}

												} else {
													oDialogInsOrdenIngreso.setBusy(false);
													oDialogInsOrdenIngreso.close();
													model.setProperty("/ERRORES2", vector);
													this.handleMessageViewPress("CIERREINSUMO");
												}

											} catch (err) {
												console.log(err);
												var dialog2 = new sap.m.Dialog({
													title: 'Éxito',
													type: 'Message',
													state: 'Success',
													content: new sap.m.Text({
														text: "Se realizó el cierre de la " + titulo + " con éxito."
													}),
													beginButton: new sap.m.Button({
														text: 'Aceptar',
														press: function () {
															this.busquedaAtrapado2();
															//this.busqueda(true);
															dialog2.close();
														}.bind(this)
													}),
													afterClose: function () {
														dialog2.destroy();
													}
												});
												dialog2.open();
											}
											oDialogInsOrdenIngreso.setBusy(false);
											oDialogInsOrdenIngreso.close();
										}.bind(this),
										error: function (response) {
											console.log(response);
											this.generarMensajeError2(response);
											oDialogInsOrdenIngreso.setBusy(false);
										}.bind(this)
									});
								}.bind(this),
								success: function (response) {
									console.log(response);
								},
								error: function (response) {
									console.log(response);
								}.bind(this)
							});

						}.bind(this)
					}),
					endButton: new sap.m.Button({
						icon: "sap-icon://cancel",
						text: "Cancelar",
						press: function () {
							oDialogInsOrdenIngreso.close();
						}
					}),
					afterClose: function () {
						oDialogInsOrdenIngreso.destroy();
					}
				});
				oDialogInsOrdenIngreso.open();
				this.getView().setBusy(false);


			},
			pressCierreAtrapado: function (e) {
				var model = this.getView().getModel();
				var objetoEvt = e.getSource().getBindingContext().getObject();
				var id = parseInt(objetoEvt.ID.toString());
				var oDialogInsOrdenIngreso = new sap.m.Dialog("idDialogInsOrdenIngreso", {
					title: "Cierre de atrapado en granja",
					contentWidth: "400px",
					draggable: true,
					resizable: true,
					icon: "sap-icon://inspect-down",
					type: "Message",
					content: [
						new sap.m.Label({
							text: "Orden de ingreso:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							text: id.toString(),
							width: "48%"
						}),
						new sap.m.Label({
							text: "Granja:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							text: objetoEvt.ID_UBI + " - " + objetoEvt.DES_GRANJA,
							width: "48%"
						}),
						new sap.m.Label({
							id: "idTextoDestino",
							visible: false,
							text: "Destino:",
							width: "48%"
						}),
						new sap.m.Label({
							visible: false,
							id: "idEspacio",
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							visible: false,
							id: "idLabelDest",
							width: "48%"
						}),
						new sap.m.Label({
							text: "Fecha/Hora Salida:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.DateTimePicker({
							width: "48%",
							id: "DTPGranja1",
							valueFormat: "HHmmss - yyyyMMdd",
							displayFormat: "HH:mm - dd/MM/yyyy",
							dateValue: new Date()
						}),
						new sap.m.Label({
							text: "Precinto:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.TextArea({
							id: "idPrecinto",
							width: "48%",
							rows: 4,
							placeholder: "Ingrese Precinto (Opcional) ... ",
							maxLength: 250
						})
					],
					beginButton: new sap.m.Button("btnOIGuardar", {
						icon: "sap-icon://save",
						text: "Cierre granja",
						visible: true,
						press: function () {

							var canContinue = true;
							var fechas = [
								sap.ui.getCore().byId("DTPGranja1")
							];
							var fechas2 = [
								sap.ui.getCore().byId("DTPGranja1")
							];
							jQuery.each(fechas, function (i, fecha) {
								if (!fecha.getValue()) {
									fecha.setValueState("Error");
									canContinue = false;
								} else {
									fecha.setValueState("None");
								}
							});
							jQuery.each(fechas2, function (i, fecha) {
								var fechaValor = fecha.getValue();
								fechaValor = fechaValor.split(" - ");
								if (fechaValor.length === 2) {
									var RegExpression = /[0-9]|\./;
									if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
										fecha.setValueState("Error");
										canContinue = false;
									} else {
										if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
											fecha.setValueState("None");
										} else {
											fecha.setValueState("Error");
											canContinue = false;
										}
									}
								} else {
									fecha.setValueState("Error");
									canContinue = false;
								}
							});
							if (canContinue) {

								oDialogInsOrdenIngreso.setBusy(true);
								var precinto = sap.ui.getCore().byId("idPrecinto").getValue();
								if (precinto === "") {
									precinto = "''";
								}
								var fechaSalida = sap.ui.getCore().byId("DTPGranja1").getValue();
								var fechaSalidaSplit = fechaSalida.split(" - ");
								var FEC_SALIDA = fechaSalidaSplit[1];
								var HORA_SALIDA = fechaSalidaSplit[0];
								if (this.idSeccionSAP !== "2") {
									var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVCG/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + id + "/" +
										objetoEvt.ID_UBI + "/" +
										FEC_SALIDA + "/" +
										HORA_SALIDA + "/" + precinto;
								} else {
									var texto = "/DEV/sap/bc/zsd_sist_desp/CAPAVCG/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + id + "/" +
										objetoEvt.ID_UBI + "/" +
										objetoEvt.DESTINO + "/" +
										FEC_SALIDA + HORA_SALIDA + "/" + precinto;
								}
								console.log(texto);
								// oDialogInsOrdenIngreso.setBusy(false);
								$.ajax(texto, {
									type: 'GET',
									async: false,
									beforeSend: function (xhr) {
										xhr.setRequestHeader("X-CSRF-Token", "Fetch");
									},
									complete: function (xhr) {
										var token = xhr.getResponseHeader("X-CSRF-Token");
										$.ajax(texto, {
											type: 'POST',
											// data: ITAB,
											beforeSend: function (xhr) {
												xhr.setRequestHeader('X-CSRF-Token', token);
											},
											success: function (response) {
												try {
													var llave = {};
													var vector = [];
													var realizar = false;
													for (var r = 0; r < response.ITAB.length; r++) {
														llave = {};
														if (response.ITAB[r].MSGTYP === "S") {
															llave.type = "Success";
															llave.title = "Mensaje de éxito";
															realizar = true;

														} else if (response.ITAB[r].MSGTYP === "W") {
															llave.type = "Warning";
															llave.title = "Mensaje de alerta";
														} else {
															llave.type = "Error";
															llave.title = "Mensaje de error";
														}
														llave.id = response.ITAB[r].ID;
														llave.subtitle = response.ITAB[r].MSG;
														vector.push(llave);
													}

													if (realizar) {
														this.getView().setBusy(true);
														// 										if (this.idSeccionSAP === "5") {
														// 	var i = "PRINTIM"
														// }else if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "2") {
														// 	var i = "PRINTJ"
														// }else if (this.idSeccionSAP === "3" && this.idEscenarioSAP === "2") {
														// 	var i = "PRINTJ"
														// }  else if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "1") {
														// 	var i = "PRINTV"
														// } else {
														// 	var i = "PRINTA"
														// }
														var i = "PRINTA";
														if (this.idSeccionSAP !== "2") {
															var a = "/DEV/sap/bc/zsd_sist_desp/" + i + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" +
																objetoEvt.ID + "/" + objetoEvt.ID_UBI + "/" +
																null + "/" + null + "/" + null;
														} else {
															var a = "/DEV/sap/bc/zsd_sist_desp/" + i + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" +
																objetoEvt.ID + "/" + objetoEvt.ID_UBI + "/" +
																objetoEvt.DESTINO + "/" + null + "/" + null;
														}

														var s = this.funcionAjax(a);
														console.log(s);
														llave = {};
														if (s.estado === "Exito") {
															llave.type = "Success";
															llave.title = "Mensaje de éxito";
															llave.id = "00";
															llave.subtitle = "Se generó correctamente el PDF.";
															vector.push(llave);
															oDialogInsOrdenIngreso.setBusy(false);
															oDialogInsOrdenIngreso.close();
															console.log(vector);
															this.PrintPdfBase64(s, null, objetoEvt, vector, "CAPAVCG", "CIERREATRAPADO");

														} else if (s.estado === "Error") {
															llave.type = "Warning";
															llave.title = "Mensaje de alerta";
															llave.id = "00";
															llave.subtitle = "No se pudo generar el PDF.";
															vector.push(llave);
															oDialogInsOrdenIngreso.setBusy(false);
															oDialogInsOrdenIngreso.close();
															model.setProperty("/ERRORES2", vector);
															this.handleMessageViewPress("CIERREATRAPADO");
															this.getView().setBusy(false);
														} else {
															llave.type = "Error";
															llave.title = "Mensaje de error";
															llave.id = "00";
															llave.subtitle = "No se pudo generar el PDF.";
															vector.push(llave);
															oDialogInsOrdenIngreso.setBusy(false);
															oDialogInsOrdenIngreso.close();
															model.setProperty("/ERRORES2", vector);
															this.handleMessageViewPress("CIERREATRAPADO");
															this.getView().setBusy(false);
														}

													} else {
														oDialogInsOrdenIngreso.setBusy(false);
														oDialogInsOrdenIngreso.close();
														model.setProperty("/ERRORES2", vector);
														this.handleMessageViewPress("CIERREATRAPADO");
													}
													// if (this.idSeccionSAP === "5") {
													// 	var i = "PRINTIM"
													// } else {
													// 	var i = "PRINTA"
													// }
													// var equis = "X";
													// var a = "/DEV/sap/bc/zsd_sist_desp/" + i + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" +
													// 	objetoEvt.ID + "/" + objetoEvt.ID_UBI + "/" +
													// 	null + "/" + null + "/" + null;
													// var s = this.funcionAjax(a);
													// console.log(s);
													// console.log(mensajeCod);
													// 					if (mensajeCod !== "No se pudo generar el ticket para el registro actual") {
													// 						var vector = [];
													// 						var llave = {};
													// 						llave.pdf_base64 = mensajeCod;
													// 						vector.push(llave);
													// 						console.log(llave);
													// 						var ITAB = JSON.stringify(vector);
													// 						console.log(ITAB);

													// 						var textoPDF = "/DEV/sap/bc/zsd_sist_desp/PDF_BASE64/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" +
													// 						objetoEvt.ID + "/" + objetoEvt.ID_UBI + "/" +
													// 						null + "/" + null + "/" + null;
													// 						console.log(textoPDF);
													// 							$.ajax(textoPDF, {
													// 	type: 'GET',
													// 	async: false,
													// 	beforeSend: function (xhr) {
													// 		xhr.setRequestHeader("X-CSRF-Token", "Fetch");
													// 	},
													// 	complete: function (xhr) {
													// 		var token = xhr.getResponseHeader("X-CSRF-Token");
													// 		$.ajax(textoPDF, {
													// 			type: 'POST',
													// 			data: ITAB,
													// 			beforeSend: function (xhr) {
													// 				xhr.setRequestHeader('X-CSRF-Token', token);
													// 			},
													// 			success: function (response) {
													// 					console.log(response);
													// 			}.bind(this),
													// 			error: function (response) {
													// 				console.log(response);
													// 				// this.generarMensajeError2(response);
													// 				// oDialogInsOrdenIngreso.setBusy(false);
													// 			}.bind(this)
													// 		});
													// 	}.bind(this),
													// 	success: function (response) {
													// 		console.log(response);
													// 	},
													// 	error: function (response) {
													// 		console.log(response);
													// 	}.bind(this)
													// });

													// 					} else {
													// 						oDialogInsOrdenIngreso.setBusy(false);
													// 						oDialogInsOrdenIngreso.close();

													// 					}

												} catch (err) {
													console.log(err);
													var dialog2 = new sap.m.Dialog({
														title: 'Éxito',
														type: 'Message',
														state: 'Success',
														content: new sap.m.Text({
															text: "Se realizó el cierre del Atrapado con éxito."
														}),
														beginButton: new sap.m.Button({
															text: 'Aceptar',
															press: function () {
																this.busquedaAtrapado();
																//this.busqueda(true);
																dialog2.close();
															}.bind(this)
														}),
														afterClose: function () {
															dialog2.destroy();
														}
													});
													dialog2.open();
												}
												oDialogInsOrdenIngreso.setBusy(false);
												oDialogInsOrdenIngreso.close();
											}.bind(this),
											error: function (response) {
												console.log(response);
												this.generarMensajeError2(response);
												oDialogInsOrdenIngreso.setBusy(false);
											}.bind(this)
										});
									}.bind(this),
									success: function (response) {
										console.log(response);
									},
									error: function (response) {
										console.log(response);
									}.bind(this)
								});

							} else {
								var dialog = new sap.m.Dialog({
									title: "Alerta",
									type: "Message",
									state: "Warning",
									content: new sap.m.Text({
										text: "Se requiere ingresar todos los campos."

									}),
									beginButton: new sap.m.Button({
										text: "Aceptar",
										type: "Emphasized",
										press: function () {
											dialog.close();
											dialog.destroy();

										}
									}),
									afterClose: function () {
										dialog.destroy();
									}
								});
								dialog.open();

							}

						}.bind(this)
					}),
					endButton: new sap.m.Button({
						icon: "sap-icon://cancel",
						text: "Cancelar",
						press: function () {
							oDialogInsOrdenIngreso.close();
						}
					}),
					afterClose: function () {
						oDialogInsOrdenIngreso.destroy();
					},
					afterOpen: function () {
						if (this.idSeccionSAP === "2") {
							sap.ui.getCore().byId("idLabelDest").setText(objetoEvt.DESTINO + " - " + objetoEvt.DES_DESTINO);
							sap.ui.getCore().byId("idLabelDest").setVisible(true);
							sap.ui.getCore().byId("idEspacio").setVisible(true);
							sap.ui.getCore().byId("idTextoDestino").setVisible(true);
						}
					}.bind(this)
				});
				oDialogInsOrdenIngreso.open();
			},
			btnAgregarPesoProm: function () {
				var model = this.getView().getModel();
				var valorPeso = this.getView().byId("idPesoPromJaba").getValue();
				var habilitar = true;
				if (valorPeso === "0" || valorPeso === "" || valorPeso === null) {
					model.setProperty("/PESOPROMJABA", []);
					var TOTAL_JABAS = "0";
					habilitar = false;
				} else {

					var PESOPROMJABA = model.getProperty("/PESOPROMJABA");
					var TOTAL_JABAS = PESOPROMJABA[0].TOTAL_JABAS;
				}
				var ordeIngSeleccionado = model.getProperty("/ordeIngSeleccionado");
				console.log(ordeIngSeleccionado);
				sap.ui.getCore().setModel(model);
				var oLista = new sap.ui.table.Table({
					visibleRowCount: 5,
					alternateRowColors: true,
					selectionMode: "None",
					width: "28.7rem",
					rows: "{/PESOPROMJABA}"
				});
				oLista.addColumn(new sap.ui.table.Column({
					width: "6.5rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Acción"
					}),
					template: new sap.m.Toolbar({
						height: "auto",
						width: "100%",
						content: [
							new sap.m.Button({
								icon: "sap-icon://delete",
								press: function (evt) {

									var objeto = evt.getSource().getBindingContext().getObject();
									var listTablaJabaAgregado = model.getProperty("/PESOPROMJABA");
									var lenghtOrden = listTablaJabaAgregado.length;
									for (var i = 0; i < lenghtOrden; i++) {
										if (listTablaJabaAgregado[i].CORRELATIVO === objeto.CORRELATIVO) {
											listTablaJabaAgregado.splice(i, 1);
											this.getView().getModel().setProperty("/PESOPROMJABA", listTablaJabaAgregado);
											oLista.getBinding("rows").refresh(true);
											sap.m.MessageToast.show("Se eliminaron la pesada por jaba del correlativo " + objeto.CORRELATIVO + ".");
											this.validarPesoPromJaba();
											return;
										}
									}
								}.bind(this)
							}),
							new sap.m.Button({
								icon: "sap-icon://edit",
								press: function (evt) {
									var objeto = evt.getSource().getBindingContext().getObject();
									var path = evt.getSource().getBindingContext().getPath();
									if (objeto.VISIBLE1) {
										evt.getSource().setType("Emphasized");
										model.setProperty(path + "/VISIBLE1", false);
										model.setProperty(path + "/VISIBLE2", true);
										sap.m.MessageToast.show("Editar habilitado.");
									} else {
										evt.getSource().setType("Default");
										model.setProperty(path + "/VISIBLE2", false);
										model.setProperty(path + "/VISIBLE1", true);
										sap.m.MessageToast.show("Editar deshabilitado.");
									}
									oLista.getBinding("rows").refresh(true);
								}.bind(this)
							})
						]
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "6rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Correlativo"
					}),
					template: new sap.m.Toolbar({
						height: "auto",
						width: "100%",
						content: [
							new sap.m.Label({
								width: "100%",
								text: "{CORRELATIVO}"
							})
						]
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Jabas"
					}),
					template: new sap.m.Toolbar({
						height: "auto",
						width: "100%",
						content: [
							new sap.m.Label({
								width: "100%",
								visible: "{VISIBLE1}",
								text: "{JABA}"
							}),
							new sap.m.Input({
								type: "Number",
								width: "100%",
								visible: "{VISIBLE2}",
								value: "{JABA}",
								change: function (evt) {
									this.validarPesoPromJaba();
								}.bind(this)
							})
						]
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Peso"
					}),
					template: new sap.m.Toolbar({
						height: "auto",
						width: "100%",
						content: [
							new sap.m.Label({
								width: "100%",
								visible: "{VISIBLE1}",
								text: "{PESO}"
							}),
							new sap.m.Input({
								type: "Number",
								width: "100%",
								visible: "{VISIBLE2}",
								value: "{PESO}",
								change: function (evt) {
									this.validarPesoPromJaba();
								}.bind(this)
							})
						]
					})
				}));
				var oDialogInsOrdenIngreso = new sap.m.Dialog("idDialogInsOrdenIngreso", {
					title: "Agregar peso Promedio Jaba (KG)",
					contentWidth: "auto",
					resizable: true,
					draggable: true,
					icon: "sap-icon://measurement-document",
					type: "Message",
					content: [
						new sap.m.Toolbar({
							width: "100%",
							height: "3rem",
							design: "Solid",
							content: [
								new sap.m.Label({
									width: "40%",
									text: "Total de jabas : ",
									textAlign: "Left",
									design: "Bold"
								}), new sap.m.Input({
									id: "idTotalJabas",
									type: "Number",
									width: "60%",
									placeholder: "Ingrese total de jabas ...",
									change: function () {
										this.validarPesoPromJaba();
									}.bind(this)
								})
							]
						}),
						new sap.m.Toolbar({
							width: "100%",
							height: "auto",
							content: [
								new sap.m.Label({
									width: "40%",
									text: "Jabas pesadas : ",
									textAlign: "Left",
									design: "Bold"
								}), new sap.m.Input({
									id: "idJabasPesadas",
									type: "Number",
									width: "60%",
									placeholder: "Ingrese jabas pesadas ..."
								})
							]
						}),
						new sap.m.Toolbar({
							width: "100%",
							height: "auto",
							content: [
								new sap.m.Label({
									width: "40%",
									text: "Peso : ",
									textAlign: "Left",
									design: "Bold"
								}), new sap.m.Input({
									id: "idPeso",
									type: "Number",
									width: "60%",
									placeholder: "Ingrese peso ..."
								})
							]
						}),
						new sap.m.Toolbar({
							width: "100%",
							height: "auto",
							content: [
								new sap.m.Label({
									width: "40%",
									text: "Restante : ",
									textAlign: "Left",
									design: "Bold"
								}), new sap.m.Input({
									editable: false,
									id: "idRestante",
									type: "Number",
									width: "60%",
									placeholder: "Calcular restante ..."
								})
							]
						}),
						new sap.m.Toolbar({
							width: "100%",
							height: "auto",
							content: [
								new sap.m.Label({
									width: "70%",
									text: "Tabla de jabas agregadas",
									textAlign: "Left"
								}), new sap.m.Button({
									icon: "sap-icon://add",
									width: "30%",
									type: "Emphasized",
									text: "Agregar",
									press: function () {
										var canContinue = true;
										var imputs = [
											sap.ui.getCore().byId("idPeso"),
											sap.ui.getCore().byId("idJabasPesadas")
										];
										jQuery.each(imputs, function (i, imput) {
											if (!imput.getValue()) {
												imput.setValueState("Error");
												canContinue = false;
											} else {
												imput.setValueState("None");
											}
										});
										if (canContinue) {
											var llave = {};

											llave.TOTAL_JABAS = sap.ui.getCore().byId("idTotalJabas").getValue();
											llave.PESO = parseFloat(sap.ui.getCore().byId("idPeso").getValue()).toFixed(2);
											llave.JABA = parseInt(sap.ui.getCore().byId("idJabasPesadas").getValue()).toString();
											llave.VISIBLE1 = true;
											llave.VISIBLE2 = false;
											var PESOPROMJABA = model.getProperty("/PESOPROMJABA");
											this.correlativoPesoPromJava++;
											llave.CORRELATIVO = this.correlativoPesoPromJava.toString();
											PESOPROMJABA.push(llave);
											model.setProperty("/PESOPROMJABA", PESOPROMJABA);
											this.validarPesoPromJaba();
										} else {
											var dialog = new sap.m.Dialog({
												title: "Alerta",
												type: "Message",
												state: "Warning",
												content: new sap.m.Text({
													text: "Se requiere seleccionar todos los campos."

												}),
												beginButton: new sap.m.Button({
													text: "Aceptar",
													type: "Emphasized",
													press: function () {
														dialog.close();
														dialog.destroy();

													}
												}),
												afterClose: function () {
													dialog.destroy();
												}
											});

											dialog.open();
											this.getView().setBusy(false);
										}
									}.bind(this)
								})
							]
						}),
						oLista
					],
					beginButton: new sap.m.Button({
						icon: "sap-icon://save",
						text: "Guardar",
						enabled: habilitar,
						id: "idButtonSave",
						press: function () {
							var model = this.getView().getModel();
							var totalPeso = 0;
							var totalJaba = sap.ui.getCore().byId("idTotalJabas").getValue();
							totalJaba = parseInt(totalJaba.toString());
							var PESOPROMJABA = model.getProperty("/PESOPROMJABA");
							for (var i = 0; i < PESOPROMJABA.length; i++) {
								totalPeso += parseFloat(PESOPROMJABA[i].PESO.toString());
								PESOPROMJABA[i].VISIBLE1 = true;
								PESOPROMJABA[i].VISIBLE2 = false;
							}
							model.setProperty("/PESOPROMJABA", PESOPROMJABA);
							var calculo = totalPeso / totalJaba;
							calculo = calculo.toFixed(2);
							this.getView().byId("idPesoPromJaba").setValue(calculo);
							sap.m.MessageToast.show("Se ha generado el peso promedio jaba (KG).");
							oDialogInsOrdenIngreso.close();
						}.bind(this)
					}),
					endButton: new sap.m.Button({
						icon: "sap-icon://cancel",
						text: "Cerrar",
						press: function () {
							oDialogInsOrdenIngreso.close();
						}
					}),
					afterClose: function () {
						oDialogInsOrdenIngreso.destroy();
					},
					afterOpen: function () {
						var PESOPROMJABA = model.getProperty("/PESOPROMJABA");
						if (PESOPROMJABA.length === 0) {
							sap.ui.getCore().byId("idTotalJabas").setValue(ordeIngSeleccionado[0].TOTAL_JABAS_VAC.toString());
							sap.ui.getCore().byId("idRestante").setValue(ordeIngSeleccionado[0].TOTAL_JABAS_VAC.toString());
						} else {
							sap.ui.getCore().byId("idTotalJabas").setValue(TOTAL_JABAS);
							var totalJaba = parseInt(TOTAL_JABAS.toString());

							var conteoJaba = 0;
							for (var i = 0; i < PESOPROMJABA.length; i++) {
								conteoJaba += parseInt(PESOPROMJABA[i].JABA.toString());
							}

							var calculo = totalJaba - conteoJaba;
							sap.ui.getCore().byId("idRestante").setValue(calculo.toString());
						}
					}.bind(this)
				});
				oDialogInsOrdenIngreso.addStyleClass("sapUiSizeCompact");
				oDialogInsOrdenIngreso.open();

			},
			btnEditarPesoProm: function (evt) {
				console.log("btnEditarPesoProm");
				var objeto = evt.getSource().getBindingContext().getObject();
				console.log(objeto);
				var path = evt.getSource().getBindingContext().getPath();
				var cantTotal = 0;
				for (var i = 0; i < objeto.DETALLE_VAC.length; i++) {
					cantTotal += parseInt(objeto.DETALLE_VAC[i].CANT_JABAS_VAC.toString());
					objeto.DETALLE_VAC[i].VISIBLE1 = true;
					objeto.DETALLE_VAC[i].VISIBLE2 = false;
				}
				var model = this.getView().getModel();
				model.setProperty("/PESOPROMJABA", objeto.DETALLE_VAC);

				var valorPeso = this.getView().byId("idPesoPromJaba").getValue();
				sap.ui.getCore().setModel(model);
				var oLista = new sap.ui.table.Table({
					visibleRowCount: 5,
					alternateRowColors: true,
					selectionMode: "None",
					width: "28.7rem",
					rows: "{/PESOPROMJABA}"
				});
				oLista.addColumn(new sap.ui.table.Column({
					width: "6.5rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Acción"
					}),
					template: new sap.m.Toolbar({
						height: "auto",
						width: "100%",
						content: [
							new sap.m.Button({
								icon: "sap-icon://delete",
								press: function (evt) {

									var objeto = evt.getSource().getBindingContext().getObject();
									var listTablaJabaAgregado = model.getProperty("/PESOPROMJABA");
									var lenghtOrden = listTablaJabaAgregado.length;
									for (var i = 0; i < lenghtOrden; i++) {
										if (listTablaJabaAgregado[i].CORRELATIVO === objeto.CORRELATIVO) {
											listTablaJabaAgregado.splice(i, 1);
											this.getView().getModel().setProperty("/PESOPROMJABA", listTablaJabaAgregado);
											oLista.getBinding("rows").refresh(true);
											sap.m.MessageToast.show("Se eliminaron la pesada por jaba del correlativo " + objeto.CORRELATIVO + ".");
											this.validarPesoPromJaba2();
											return;
										}
									}
								}.bind(this)
							}),
							new sap.m.Button({
								icon: "sap-icon://edit",
								press: function (evt) {
									var objeto = evt.getSource().getBindingContext().getObject();
									var path = evt.getSource().getBindingContext().getPath();
									if (objeto.VISIBLE1) {
										evt.getSource().setType("Emphasized");
										model.setProperty(path + "/VISIBLE1", false);
										model.setProperty(path + "/VISIBLE2", true);
										sap.m.MessageToast.show("Editar habilitado.");
									} else {
										evt.getSource().setType("Default");
										model.setProperty(path + "/VISIBLE2", false);
										model.setProperty(path + "/VISIBLE1", true);
										sap.m.MessageToast.show("Editar deshabilitado.");
									}
									oLista.getBinding("rows").refresh(true);
								}.bind(this)
							})
						]
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "6rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Correlativo"
					}),
					template: new sap.m.Toolbar({
						height: "auto",
						width: "100%",
						content: [
							new sap.m.Label({
								width: "100%",
								text: "{CORRELATIVO}"
							})
						]
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Jabas"
					}),
					template: new sap.m.Toolbar({
						height: "auto",
						width: "100%",
						content: [
							new sap.m.Label({
								width: "100%",
								visible: "{VISIBLE1}",
								text: "{CANT_JABAS_VAC}"
							}),
							new sap.m.Input({
								type: "Number",
								width: "100%",
								visible: "{VISIBLE2}",
								value: "{CANT_JABAS_VAC}",
								change: function (evt) {
									this.validarPesoPromJaba2();
								}.bind(this)
							})
						]
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Peso"
					}),
					template: new sap.m.Toolbar({
						height: "auto",
						width: "100%",
						content: [
							new sap.m.Label({
								width: "100%",
								visible: "{VISIBLE1}",
								text: "{PESO}"
							}),
							new sap.m.Input({
								type: "Number",
								width: "100%",
								visible: "{VISIBLE2}",
								value: "{PESO}",
								change: function (evt) {
									this.validarPesoPromJaba2();
								}.bind(this)
							})
						]
					})
				}));
				var oDialogInsOrdenIngreso = new sap.m.Dialog("idDialogInsOrdenIngreso", {
					title: "Editar peso Promedio Jaba (KG)",
					contentWidth: "auto",
					resizable: true,
					draggable: true,
					icon: "sap-icon://measurement-document",
					type: "Message",
					content: [
						new sap.m.Toolbar({
							width: "100%",
							height: "3rem",
							design: "Solid",
							content: [
								new sap.m.Label({
									width: "40%",
									text: "Total de jabas : ",
									textAlign: "Left",
									design: "Bold"
								}), new sap.m.Input({
									id: "idTotalJabas",
									type: "Number",
									width: "60%",
									value: cantTotal,
									placeholder: "Ingrese total de jabas ...",
									change: function () {
										this.validarPesoPromJaba2();
									}.bind(this)
								})
							]
						}),
						new sap.m.Toolbar({
							width: "100%",
							height: "auto",
							content: [
								new sap.m.Label({
									width: "40%",
									text: "Jabas pesadas : ",
									textAlign: "Left",
									design: "Bold"
								}), new sap.m.Input({
									id: "idJabasPesadas",
									type: "Number",
									width: "60%",
									value: "0",
									placeholder: "Ingrese jabas pesadas ..."
								})
							]
						}),
						new sap.m.Toolbar({
							width: "100%",
							height: "auto",
							content: [
								new sap.m.Label({
									width: "40%",
									text: "Peso : ",
									textAlign: "Left",
									design: "Bold"
								}), new sap.m.Input({
									id: "idPeso",
									type: "Number",
									width: "60%",
									value: "0",
									placeholder: "Ingrese peso ..."
								})
							]
						}),
						new sap.m.Toolbar({
							width: "100%",
							height: "auto",
							content: [
								new sap.m.Label({
									width: "40%",
									text: "Restante : ",
									textAlign: "Left",
									design: "Bold"
								}), new sap.m.Input({
									editable: false,
									id: "idRestante",
									type: "Number",
									width: "60%",
									value: "0",
									placeholder: "Calcular restante ..."
								})
							]
						}),
						new sap.m.Toolbar({
							width: "100%",
							height: "auto",
							content: [
								new sap.m.Label({
									width: "70%",
									text: "Tabla de jabas agregadas",
									textAlign: "Left"
								}), new sap.m.Button({
									icon: "sap-icon://add",
									width: "30%",
									type: "Emphasized",
									text: "Agregar",
									press: function () {
										var canContinue = true;
										var imputs = [
											sap.ui.getCore().byId("idPeso"),
											sap.ui.getCore().byId("idJabasPesadas")
										];
										jQuery.each(imputs, function (i, imput) {
											if (!imput.getValue()) {
												imput.setValueState("Error");
												canContinue = false;
											} else {
												imput.setValueState("None");
											}
										});
										if (canContinue) {
											var llave = {};

											llave.PESO = parseFloat(sap.ui.getCore().byId("idPeso").getValue()).toFixed(2);
											llave.CANT_JABAS_VAC = parseInt(sap.ui.getCore().byId("idJabasPesadas").getValue()).toString();
											llave.VISIBLE1 = true;
											llave.VISIBLE2 = false;
											var PESOPROMJABA = model.getProperty("/PESOPROMJABA");
											var mayor = 0;
											for (var p = 0; p < PESOPROMJABA.length; p++) {
												var valor = parseInt(PESOPROMJABA[p].CORRELATIVO.toString());
												if (valor > mayor) {
													mayor = valor;
												}
											}
											mayor++;
											if (mayor.toString().length === 1) {
												llave.CORRELATIVO = "00" + mayor;
											} else if (mayor.toString().length === 2) {
												llave.CORRELATIVO = "0" + mayor;
											} else if (mayor.toString().length === 3) {
												llave.CORRELATIVO = "" + mayor;
											}
											PESOPROMJABA.push(llave);
											model.setProperty("/PESOPROMJABA", PESOPROMJABA);
											this.validarPesoPromJaba2();
										} else {
											var dialog = new sap.m.Dialog({
												title: "Alerta",
												type: "Message",
												state: "Warning",
												content: new sap.m.Text({
													text: "Se requiere seleccionar todos los campos."

												}),
												beginButton: new sap.m.Button({
													text: "Aceptar",
													type: "Emphasized",
													press: function () {
														dialog.close();
														dialog.destroy();

													}
												}),
												afterClose: function () {
													dialog.destroy();
												}
											});

											dialog.open();
											this.getView().setBusy(false);
										}
									}.bind(this)
								})
							]
						}),
						oLista
					],
					beginButton: new sap.m.Button({
						icon: "sap-icon://save",
						text: "Guardar",
						id: "idButtonSave",
						press: function () {
							var model = this.getView().getModel();
							var totalPeso = 0;
							var totalJaba = sap.ui.getCore().byId("idTotalJabas").getValue();
							totalJaba = parseInt(totalJaba.toString());
							var PESOPROMJABA = model.getProperty("/PESOPROMJABA");
							for (var i = 0; i < PESOPROMJABA.length; i++) {
								totalPeso += parseFloat(PESOPROMJABA[i].PESO.toString());
								PESOPROMJABA[i].VISIBLE1 = true;
								PESOPROMJABA[i].VISIBLE2 = false;
							}
							console.log(totalPeso);
							var calculo = totalPeso / totalJaba;
							calculo = calculo.toFixed(2);
							console.log(calculo);
							console.log(path);
							model.setProperty(path + "/PESO_PROM", calculo);
							sap.m.MessageToast.show("Se ha actualizado el peso promedio de jaba (KG).");
							oDialogInsOrdenIngreso.close();
						}.bind(this)
					}),
					endButton: new sap.m.Button({
						icon: "sap-icon://cancel",
						text: "Cerrar",
						press: function () {
							oDialogInsOrdenIngreso.close();
						}
					}),
					afterClose: function () {
						oDialogInsOrdenIngreso.destroy();
					},
					afterOpen: function () { }.bind(this)
				});
				oDialogInsOrdenIngreso.addStyleClass("sapUiSizeCompact");
				oDialogInsOrdenIngreso.open();

			},
			btnResumenPesoProm: function (evt) {
				var objeto = evt.getSource().getBindingContext().getObject();
				var path = evt.getSource().getBindingContext().getPath();
				var cantTotal = 0;
				for (var i = 0; i < objeto.DETALLE_VAC.length; i++) {
					cantTotal += parseInt(objeto.DETALLE_VAC[i].CANT_JABAS_VAC.toString());
					objeto.DETALLE_VAC[i].VISIBLE1 = true;
					objeto.DETALLE_VAC[i].VISIBLE2 = false;
				}
				var model = this.getView().getModel();
				model.setProperty("/PESOPROMJABA", objeto.DETALLE_VAC);

				var valorPeso = this.getView().byId("idPesoPromJaba").getValue();
				sap.ui.getCore().setModel(model);
				var oLista = new sap.ui.table.Table({
					visibleRowCount: 5,
					alternateRowColors: true,
					selectionMode: "None",
					width: "23.3rem",
					rows: "{/PESOPROMJABA}"
				});
				oLista.addColumn(new sap.ui.table.Column({
					width: "6rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Correlativo"
					}),
					template: new sap.m.Toolbar({
						height: "auto",
						width: "100%",
						content: [
							new sap.m.Label({
								width: "100%",
								text: "{CORRELATIVO}"
							})
						]
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Jabas"
					}),
					template: new sap.m.Toolbar({
						height: "auto",
						width: "100%",
						content: [
							new sap.m.Label({
								width: "100%",
								visible: "{VISIBLE1}",
								text: "{CANT_JABAS_VAC}"
							}),
							new sap.m.Input({
								type: "Number",
								width: "100%",
								visible: "{VISIBLE2}",
								value: "{CANT_JABAS_VAC}",
								change: function (evt) {
									this.validarPesoPromJaba2();
								}.bind(this)
							})
						]
					})
				}));
				oLista.addColumn(new sap.ui.table.Column({
					width: "8rem",
					hAlign: "Center",
					label: new sap.m.Text({
						text: "Peso"
					}),
					template: new sap.m.Toolbar({
						height: "auto",
						width: "100%",
						content: [
							new sap.m.Label({
								width: "100%",
								visible: "{VISIBLE1}",
								text: "{PESO}"
							}),
							new sap.m.Input({
								type: "Number",
								width: "100%",
								visible: "{VISIBLE2}",
								value: "{PESO}",
								change: function (evt) {
									this.validarPesoPromJaba2();
								}.bind(this)
							})
						]
					})
				}));
				var oDialogInsOrdenIngreso = new sap.m.Dialog("idDialogInsOrdenIngreso", {
					title: "Resumen peso Promedio Jaba (KG)",
					contentWidth: "auto",
					resizable: true,
					draggable: true,
					icon: "sap-icon://measurement-document",
					type: "Message",
					content: [
						new sap.m.Toolbar({
							width: "100%",
							height: "3rem",
							design: "Solid",
							content: [
								new sap.m.Label({
									width: "40%",
									text: "Total de jabas : ",
									textAlign: "Left",
									design: "Bold"
								}), new sap.m.Input({
									id: "idTotalJabas",
									type: "Number",
									width: "60%",
									value: cantTotal,
									editable: false,
									placeholder: "Ingrese total de jabas ..."
								})
							]
						}),
						oLista
					],
					endButton: new sap.m.Button({
						icon: "sap-icon://cancel",
						text: "Cerrar",
						press: function () {
							oDialogInsOrdenIngreso.close();
						}
					}),
					afterClose: function () {
						oDialogInsOrdenIngreso.destroy();
					},
					afterOpen: function () { }.bind(this)
				});
				oDialogInsOrdenIngreso.addStyleClass("sapUiSizeCompact");
				oDialogInsOrdenIngreso.open();

			},
			validarPesoPromJaba: function () {
				var model = this.getView().getModel();
				var totalJaba = sap.ui.getCore().byId("idTotalJabas").getValue();
				if (totalJaba !== null && totalJaba !== undefined && totalJaba !== "") {
					totalJaba = parseInt(totalJaba.toString());
				} else {
					totalJaba = 0;
				}
				var PESOPROMJABA = model.getProperty("/PESOPROMJABA");
				var conteoJaba = 0;
				for (var i = 0; i < PESOPROMJABA.length; i++) {
					PESOPROMJABA[i].TOTAL_JABAS = totalJaba.toString();
					conteoJaba += parseInt(PESOPROMJABA[i].JABA.toString());
				}
				var calculo = totalJaba - conteoJaba;
				sap.ui.getCore().byId("idRestante").setValue(calculo.toString());

				if (totalJaba === 0 || PESOPROMJABA.length === 0) {
					sap.ui.getCore().byId("idButtonSave").setEnabled(false);
				} else {
					if (totalJaba === conteoJaba) {
						sap.m.MessageToast.show("Las jabas agregadas corresponden al total de jabas.");
						sap.ui.getCore().byId("idButtonSave").setEnabled(true);
					} else {
						sap.ui.getCore().byId("idButtonSave").setEnabled(false);
					}
				}
			},
			validarPesoPromJaba2: function () {
				var model = this.getView().getModel();
				var totalJaba = sap.ui.getCore().byId("idTotalJabas").getValue();
				if (totalJaba !== null && totalJaba !== undefined && totalJaba !== "") {
					totalJaba = parseInt(totalJaba.toString());
				} else {
					totalJaba = 0;
				}
				var PESOPROMJABA = model.getProperty("/PESOPROMJABA");
				var conteoJaba = 0;
				for (var i = 0; i < PESOPROMJABA.length; i++) {
					conteoJaba += parseInt(PESOPROMJABA[i].CANT_JABAS_VAC.toString());
				}
				var calculo = totalJaba - conteoJaba;
				sap.ui.getCore().byId("idRestante").setValue(calculo.toString());

				if (totalJaba === 0 || PESOPROMJABA.length === 0) {
					sap.ui.getCore().byId("idButtonSave").setEnabled(false);
				} else {
					if (totalJaba === conteoJaba) {
						sap.m.MessageToast.show("Las jabas agregadas corresponden al total de jabas.");
						sap.ui.getCore().byId("idButtonSave").setEnabled(true);
					} else {
						sap.ui.getCore().byId("idButtonSave").setEnabled(false);
					}
				}
			},
			pressCierrePesadoJaba: function (e) {
				var model = this.getView().getModel();
				var objetoEvt = e.getSource().getBindingContext().getObject();
				var id = parseInt(objetoEvt.ID.toString());
				var oDialogInsOrdenIngreso = new sap.m.Dialog("idDialogInsOrdenIngreso", {
					title: "Cierre de pesado por jabas",
					contentWidth: "400px",
					draggable: true,
					resizable: true,
					icon: "sap-icon://inspect-down",
					type: "Message",
					content: [
						new sap.m.Label({
							text: "Orden de ingreso:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.Label({
							text: id.toString(),
							width: "48%"
						}),
						// new sap.m.Label({
						// 	text: "Granja:",
						// 	width: "48%"
						// }),
						// new sap.m.Label({
						// 	text: "",
						// 	width: "4%"
						// }),
						// new sap.m.Label({
						// 	text: objetoEvt.ID_UBI + " - " + objetoEvt.DES_GRANJA,
						// 	width: "48%"
						// }),
						new sap.m.Label({
							text: "Fecha/Hora Salida:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.DateTimePicker({
							width: "48%",
							id: "DTPGranja1",
							valueFormat: "HHmmss - yyyyMMdd",
							displayFormat: "HH:mm - dd/MM/yyyy",
							dateValue: new Date()
						}),
						new sap.m.Label({
							text: "Precinto:",
							width: "48%"
						}),
						new sap.m.Label({
							text: "",
							width: "4%"
						}),
						new sap.m.TextArea({
							id: "idPrecinto",
							width: "48%",
							rows: 4,
							placeholder: "Ingrese Precinto (Opcional) ... ",
							maxLength: 250
						})
					],
					beginButton: new sap.m.Button("btnOIGuardar", {
						icon: "sap-icon://save",
						text: "Cierre pesado por jabas",
						visible: true,
						press: function () {
							var canContinue = true;
							var fechas = [
								sap.ui.getCore().byId("DTPGranja1")
							];
							var fechas2 = [
								sap.ui.getCore().byId("DTPGranja1")
							];
							jQuery.each(fechas, function (i, fecha) {
								if (!fecha.getValue()) {
									fecha.setValueState("Error");
									canContinue = false;
								} else {
									fecha.setValueState("None");
								}
							});
							jQuery.each(fechas2, function (i, fecha) {
								var fechaValor = fecha.getValue();
								fechaValor = fechaValor.split(" - ");
								if (fechaValor.length === 2) {
									var RegExpression = /[0-9]|\./;
									if (!RegExpression.test(fechaValor[0]) || !RegExpression.test(fechaValor[1])) {
										fecha.setValueState("Error");
										canContinue = false;
									} else {
										if (fechaValor[0].length === 6 && fechaValor[1].length === 8) {
											fecha.setValueState("None");
										} else {
											fecha.setValueState("Error");
											canContinue = false;
										}
									}
								} else {
									fecha.setValueState("Error");
									canContinue = false;
								}
							});
							if (canContinue) {
								oDialogInsOrdenIngreso.setBusy(true);
								var precinto = sap.ui.getCore().byId("idPrecinto").getValue();
								if (precinto === "") {
									precinto = "''";
								}
								var fechaSalida = sap.ui.getCore().byId("DTPGranja1").getValue();
								var fechaSalidaSplit = fechaSalida.split(" - ");
								var FEC_SALIDA = fechaSalidaSplit[1];
								var HORA_SALIDA = fechaSalidaSplit[0];
								var texto = "/DEV/sap/bc/zsd_sist_desp/PESJABCI/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + id + "/" +
									FEC_SALIDA + "/" +
									HORA_SALIDA + "/" +
									precinto + "/" + null;
								console.log(texto);
								$.ajax(texto, {
									type: 'GET',
									async: false,
									beforeSend: function (xhr) {
										xhr.setRequestHeader("X-CSRF-Token", "Fetch");
									},
									complete: function (xhr) {
										var token = xhr.getResponseHeader("X-CSRF-Token");
										$.ajax(texto, {
											type: 'POST',
											// data: ITAB,
											beforeSend: function (xhr) {
												xhr.setRequestHeader('X-CSRF-Token', token);
											},
											success: function (response) {
												try {
													var llave = {};
													var vector = [];
													var realizar = false;
													for (var r = 0; r < response.ITAB.length; r++) {
														llave = {};
														if (response.ITAB[r].MSGTYP === "S") {
															llave.type = "Success";
															llave.title = "Mensaje de éxito";
															realizar = true;
														} else if (response.ITAB[r].MSGTYP === "W") {
															llave.type = "Warning";
															llave.title = "Mensaje de alerta";
														} else {
															llave.type = "Error";
															llave.title = "Mensaje de error";
														}
														llave.id = response.ITAB[r].ID;
														llave.subtitle = response.ITAB[r].MSG;
														vector.push(llave);
													}
													// oDialogInsOrdenIngreso.setBusy(false);
													// oDialogInsOrdenIngreso.close();
													// model.setProperty("/ERRORES2", vector);
													// this.handleMessageViewPress("CIERREJABA");

													if (realizar) {
														this.getView().setBusy(true);
														if (this.idSeccionSAP === "5") {
															var i = "PRINTIM"
														} else if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "2") {
															var i = "PRINTJ"
														} else if (this.idSeccionSAP === "3" && this.idEscenarioSAP === "2") {
															var i = "PRINTJ"
														} else if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "1") {
															var i = "PRINTV"
														} else {
															var i = "PRINTA"
														} var a = "/DEV/sap/bc/zsd_sist_desp/" + i + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" +
															objetoEvt.ID + "/" + objetoEvt.ID_UBI + "/" +
															null + "/" + null + "/" + null;
														var s = this.funcionAjax(a);
														console.log(s);
														llave = {};
														if (s.estado === "Exito") {
															llave.type = "Success";
															llave.title = "Mensaje de éxito";
															llave.id = "00";
															llave.subtitle = "Se generó correctamente el PDF.";
															vector.push(llave);
															oDialogInsOrdenIngreso.setBusy(false);
															oDialogInsOrdenIngreso.close();
															console.log(vector);
															this.PrintPdfBase64(s, null, objetoEvt, vector, "PESJABCI", "CIERREJABA");

														} else if (s.estado === "Error") {
															llave.type = "Warning";
															llave.title = "Mensaje de alerta";
															llave.id = "00";
															llave.subtitle = "No se pudo generar el PDF.";
															vector.push(llave);
															oDialogInsOrdenIngreso.setBusy(false);
															oDialogInsOrdenIngreso.close();
															model.setProperty("/ERRORES2", vector);
															this.handleMessageViewPress("CIERREJABA");
															this.getView().setBusy(false);
														} else {
															llave.type = "Error";
															llave.title = "Mensaje de error";
															llave.id = "00";
															llave.subtitle = "No se pudo generar el PDF.";
															vector.push(llave);
															oDialogInsOrdenIngreso.setBusy(false);
															oDialogInsOrdenIngreso.close();
															model.setProperty("/ERRORES2", vector);
															this.handleMessageViewPress("CIERREJABA");
															this.getView().setBusy(false);
														}

													} else {
														oDialogInsOrdenIngreso.setBusy(false);
														oDialogInsOrdenIngreso.close();
														model.setProperty("/ERRORES2", vector);
														this.handleMessageViewPress("CIERREJABA");
													}



												} catch (err) {
													console.log(err);
													var dialog2 = new sap.m.Dialog({
														title: 'Éxito',
														type: 'Message',
														state: 'Success',
														content: new sap.m.Text({
															text: "Se realizó el cierre de pesado por jabas con éxito."
														}),
														beginButton: new sap.m.Button({
															text: 'Aceptar',
															press: function () {
																this.busquedaJabas();
																//this.busqueda(true);
																dialog2.close();
															}.bind(this)
														}),
														afterClose: function () {
															dialog2.destroy();
														}
													});
													dialog2.open();
												}
												oDialogInsOrdenIngreso.setBusy(false);
												oDialogInsOrdenIngreso.close();
											}.bind(this),
											error: function (response) {
												console.log(response);
												this.generarMensajeError2(response);
												oDialogInsOrdenIngreso.setBusy(false);
											}.bind(this)
										});
									}.bind(this),
									success: function (response) {
										console.log(response);
									},
									error: function (response) {
										console.log(response);
									}.bind(this)
								});

							} else {
								var dialog = new sap.m.Dialog({
									title: "Alerta",
									type: "Message",
									state: "Warning",
									content: new sap.m.Text({
										text: "Se requiere ingresar todos los campos."

									}),
									beginButton: new sap.m.Button({
										text: "Aceptar",
										type: "Emphasized",
										press: function () {
											dialog.close();
											dialog.destroy();

										}
									}),
									afterClose: function () {
										dialog.destroy();
									}
								});
								dialog.open();

							}
						}.bind(this)
					}),
					endButton: new sap.m.Button({
						icon: "sap-icon://cancel",
						text: "Cancelar",
						press: function () {
							oDialogInsOrdenIngreso.close();
						}
					}),
					afterClose: function () {
						oDialogInsOrdenIngreso.destroy();
					}
				});
				oDialogInsOrdenIngreso.open();
			},
			PrintPdfTicket: function (e) {

				var t = e.getSource().getBindingContext().getObject();
				console.log(t);

				this.gGlobalCodigoDestino = null; //20230413-2

				if (this.idSeccionSAP === "5") {
					var i = "PRINTIM"
				} else if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "2") {
					var i = "PRINTJ"
				} else if (this.idSeccionSAP === "3" && this.idEscenarioSAP === "2") {
					var i = "PRINTJ"
				} else if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "1") {
					var i = "PRINTV"
				} else {
					var i = "PRINTA"
				}
				var granja = t.ID_UBI;
				if (granja === "" || granja === undefined) {
					granja = null;
				}
				var a = "/DEV/sap/bc/zsd_sist_desp/" + i + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + t.ID + "/" + granja + "/" +
					null + "/" + null + "/" + null;
				console.log(a);
				var s = this.funcionAjax(a); //MM-20250717-0053-MEJORA-PONER
				/* var s = this.met_odata_3(); */ //MM-20250717-0053-MEJORA-QUITAR
				console.log(s);

				// CÓDIGO QR // 20221129
				var oTextoQr = s.contenido.ITAB[0].GUIA_CAB[0].CDR;
				console.log(oTextoQr);

				//var baseURL = "http://chart.apis.google.com/chart?cht=qr&chs=250x250&chl=";
				var baseURL = "https://quickchart.io/qr?text="; //MM-20240112
				var allString = oTextoQr;
				var url = baseURL + allString + "&size=250";
				// 20221129

				this.gGlobalTextoIdSap = i + "-" + this.idSeccionSAP + "-" + this.idEscenarioSAP; //20230413-2

				var dialog = new sap.m.Dialog({
					title: "Acción ticket",
					type: "Message",
					state: "Information",
					icon: "sap-icon://sys-last-page",
					content: [
						new sap.m.Label({
							text: "Seleccione alguna de las dos opciones :",
							width: "100%",
							wrapping: true,
							design: "Standard"
						}),
						new sap.m.Button({
							text: "Imprimir",
							type: "Emphasized",
							width: "100%",
							icon: "sap-icon://print",
							press: function () {
								dialog.close();
								if (s.estado === "Exito") {
									try {

										var o = $.sap.getModulePath("DespachoAvesVivas.DespachoAvesVivas", "/css/");
										var d = o + "style2.css";
										var l = s.contenido.ITAB[0].GUIA_DET;
										var g = s.contenido.ITAB[0].GUIA_CAB[0];
										let o_campo_carreta = g.ZZ_CARRETA === undefined ? "" : g.ZZ_CARRETA; //MM-20250717-0053-MEJORA
										let o_campo_tarj_circula = g.ZZ_TARJETA_CIRCULA === undefined ? "" : g.ZZ_TARJETA_CIRCULA; //MM-20250717-0053-MEJORA
										var c = "<html>";
										c += "<head>";
										c += '<link rel="stylesheet" href="' + d + '" type="text/css" />';
										c += "</head>";
										c += "<body>";
										c += '<p style="text-align: center;font-size: 12px;">' + g.RAZON_SOCIAL + "</p>";
										c += '<p style="text-align: center;font-size: 12px;">' + g.DIR_RAZON_SOCIAL + "</p>";
										var b = g.FECHA_GUIA;
										var u = b.substring(0, 4);
										var h = b.substring(4, 6);
										var p = b.substring(6, 8);
										b = u + "/" + h + "/" + p;
										c += '<p style="text-align: center;font-size: 12px;">' + g.RUC_RAZON_SOCIAL + "</p>";
										c += '<p style="text-align: center;font-size: 12px;">' + b + "</p>";
										c += "<hr>";
										c += '<p style="text-align: center; font-size: 12px;">GUÍA DE REMISIÓN ELECTRÓNICA</p>';
										c += '<p style="text-align: center; font-size: 12px;">' + g.SERIE_CORRELATIVO + "</p>";
										c += "<hr>";
										c += '<table style="width: 100%;">';
										c += "<tbody>";
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Fecha de entrega de bienes al transportista</span>';
										c += "<br>";
										c += "</td>";
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											this.fechaFormato(g.FECHA_ENT_BIENES) + "</span>"; //20230413 AHORA
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										c += "<tr>";
										//20230413
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Dirección Partida</span>';
										c += "<br>";
										c += "</td>";
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											g.DIR_PARTIDA + "</span>";
										c += "</tr>";
										c += "<tr>";
										//20230413
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Destinatario</span>';
										c += "<br>";
										c += "</td>";
										//20230413-2
										console.log(this.gGlobalTextoIdSap);
										console.log(this.gGlobalCodigoDestino);
										var oVariableDesCod1 = "";
										if (this.gGlobalTextoIdSap === "CAPAVBU-2-2") {
											if (this.gGlobalCodigoDestino === "B011") {
												oVariableDesCod1 = g.DESTINATARIO;
											} else {
												oVariableDesCod1 = "REDONDOS S.A";
											}
										} else {
											oVariableDesCod1 = g.DESTINATARIO;
										}
										//20230413-2
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											oVariableDesCod1 + "</span>"; //20230413-2
										c += "</tr>";
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Dirección Destino</span>';
										c += "<br>";
										c += "</td>";
										//20230413
										console.log(this.gGlobalTextoIdSap);
										console.log(this.gGlobalCodigoDestino);
										var oVariableDesMot1 = "";
										if (this.gGlobalTextoIdSap === "CAPAVBU-2-2") {
											if (this.gGlobalCodigoDestino === "B011") {
												oVariableDesMot1 = g.DIR_PARTIDA;
											} else {
												//oVariableDesMot1 = g.DIR_DESTINO;
												oVariableDesMot1 = g.DIR_BALANZA; //20230413-2
											}
										} else if (this.gGlobalTextoIdSap === "PESJABU-1-2" || this.gGlobalTextoIdSap === "PESJABU-3-2") {
											oVariableDesMot1 = g.DIR_PARTIDA;
										} else {
											oVariableDesMot1 = g.DIR_DESTINO;
										}
										//20230413
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											oVariableDesMot1 + "</span>"; //20230413
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">RUC Destinatario</span>';
										c += "<br>";
										c += "</td>";
										//20230413-2
										console.log(this.gGlobalTextoIdSap);
										console.log(this.gGlobalCodigoDestino);
										var oVariableDesClt1 = "";
										if (this.gGlobalTextoIdSap === "CAPAVBU-2-2") {
											if (this.gGlobalCodigoDestino === "B011") {
												oVariableDesClt1 = g.RUC_CLIENTE;
											} else {
												oVariableDesClt1 = "20221084684";
											}
										} else {
											oVariableDesClt1 = g.RUC_CLIENTE;
										}
										//20230413-2
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											oVariableDesClt1 + "</span>"; //20230413-2
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Transportista&nbsp;</span>';
										c += "<br>";
										c += "</td>";
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											g.TRANSPORTISTA + "</span>";
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">RUC Transportista</span>';
										c += "<br>";
										c += "</td>";
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											g.RUC_TRANSPORTISTA + "</span>";
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Placa Vehículo</span>';
										c += "<br>";
										c += "</td>";
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											g.PLACA_VEHICULO + "</span>";
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Placa Carreta</span>';
										c += "<br>";
										c += "</td>";
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											g.PLACA_CARRETA + "</span>";
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Cert.Insc.Mic.Nro</span>';
										c += "<br>";
										c += "</td>";
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											g.CERT_INSCRIP + "</span>";
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Nro. Licencia</span>';
										c += "<br>";
										c += "</td>";
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											g.NRO_LICENCIA + "</span>";
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Chofer</span>';
										c += "<br>";
										c += "</td>";
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											g.CHOFER + "</span>";
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Motivo</span>';
										c += "<br>";
										c += "</td>";
										//20230413
										console.log(this.gGlobalTextoIdSap);
										console.log(this.gGlobalCodigoDestino);
										var oVariableDesMot2 = "";
										if (this.gGlobalTextoIdSap === "CAPAVBU-2-2") {
											if (this.gGlobalCodigoDestino === "B011") {
												oVariableDesMot2 = "OTROS - CONTROL INTERNO";
											} else {
												//oVariableDesMot2 = g.MOTIVO;
												oVariableDesMot2 = "TRASLADO ENTRE ESTABLECIMIENTOS DE UNA MISMA EMPRESA"; //20230413-2
											}
										} else if (this.gGlobalTextoIdSap === "PESJABU-1-2" || this.gGlobalTextoIdSap === "PESJABU-3-2") {
											oVariableDesMot2 = "OTROS - CONTROL INTERNO";
										} else {
											oVariableDesMot2 = g.MOTIVO;
										}
										//20230413
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											oVariableDesMot2 + "</span>"; //20230413
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										var titulo = this.getView().byId("idPesadaTitulo").getText();
										//if (this.idSeccionSAP !== "5") {
										//if (titulo !== "Listado Pesada Final" || this.idSeccionSAP !== "1") {
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Granja</span>';
										c += "<br>";
										c += "</td>";
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											g.GRANJA + "</span> ";
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										//}
										//}
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Orden de ingreso</span>';
										c += "<br>";
										c += "</td>";
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											g.ORDEN_INGRESO + "</span>";
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										/* MM-20250717-0053-MEJORA */
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Nro. Carreta</span>';
										c += "<br>";
										c += "</td>";
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											o_campo_carreta + "</span>";
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										c += "<tr>";
										c +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Tarj. Circulación</span>';
										c += "<br>";
										c += "</td>";
										c +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											o_campo_tarj_circula + "</span>";
										c += "<br>";
										c += "</td>";
										c += "</tr>";
										/* MM-20250717-0053-MEJORA */
										c += "</tbody>";
										c += "</table>";
										c += "<hr>";
										c += '<table style="width: 100%;">';
										c += "<tbody>";
										c += "<tr>";
										c += '<td style="width: 13.0809%;">';
										c += '<div style="text-align: center;font-size: 12px;">Cantidad</div>';
										c += "</td>";
										c += '<td style="width: 8.6059%;">';
										c += '<div style="text-align: center;font-size: 12px;">Unidad</div>';
										c += "</td>";
										c += '<td style="width: 22.031%;">';
										c += '<div style="text-align: center;font-size: 12px;">Código</div>';
										c += "</td>";
										c += '<td style="width: 55.7659%;">';
										c += '<div style="text-align: center;font-size: 12px;">Descripción</div>';
										c += "</td>";
										c += "</tr>";
										c += "</tbody>";
										c += "</table>";
										c += "<hr>";
										c += '<table style="width: 100%;">';
										c += "<tbody>";
										for (var I = 0; I < l.length; I++) {
											c += "<tr>";
											c += '<td style="width: 13.0809%;">';
											c += '<div style="text-align: center;font-size: 12px;">' + l[I].CANTIDAD.trim() + "</div>";
											c += "</td>";
											c += '<td style="width: 8.6059%;">';
											c += '<div style="text-align: center;font-size: 12px;">' + l[I].UM + "</div>";
											c += "</td>";
											c += '<td style="width: 22.031%;">';
											c += '<div style="text-align: center;font-size: 12px;">' + l[I].CODIGO + "</div>";
											c += "</td>";
											c += '<td style="width: 55.7659%;">';
											c += '<div style="text-align: center;font-size: 12px;">' + l[I].DESCRIPCION + "</div>";
											c += "</td>";
											c += "</tr>";
										}
										c += "</tbody>";
										c += "</table>";
										c += '<table style="width: 100%;">';
										c += "<tbody>";
										c += "<tr>";
										var titulo = this.getView().byId("idPesadaTitulo").getText();
										if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "1" && titulo === "Listado Pesada Final") {
											c += '<td style="width: 28.2272%;font-size: 12px;"  valign="top";>Peso Facturar [kg]:';
										} else {
											c += '<td style="width: 28.2272%;font-size: 12px;"  valign="top";>Peso Total Aprox. [kg]:';
										}
										c += "<br>";
										c += "</td>";
										c += '<td style="width: 71.6007%;font-size: 12px;" valign="bottom";>' + parseFloat(g.PESO_TOTAL_APROX.toString()).toFixed(
											2) + "</td>";
										c += "</tr>";
										if (this.idSeccionSAP !== "5") {
											c += "<tr>";
											c += '<td style="width: 28.2272%;font-size: 12px;" valign="top";>Precintos: ';
											c += "<br>";
											c += "</td>";
											c += '<td style="width: 71.6007%;font-size: 12px;" valign="top";>' + g.PRECINTOS + "</td>";
											c += "</tr>";
										}
										c += "</tbody>";
										c += "</table>";

										c += '<hr>';

										// n += '<table style="width: 100%;">';
										// n += '<tbody>';
										// n += '<tr>';
										// n +=
										// 	'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Valor Resumen</span>';
										// n += '<br>';
										// n += '</td>';
										// n +=
										// 	'<td style="width: 73.494%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
										// 	r.VALOR_RESUMEN + '</span>';
										// n += '<br>';
										// n += '</td>';
										// n += '</tr>';
										// n += '</tbody>';
										// n += '</table>';

										/*c += '<p style="text-align: center;font-size: 12px;">Valor Resumen: ' + g.VALOR_RESUMEN + '</p>';

										c += '<p style="text-align: center;font-size: 12px;">Autorizado Mediante resolución</p>';
										c += '<p style="text-align: center;font-size: 12px;">Nro. 0180050001135/SUNAT</p>';*/
										c += '<table style="width: 100%;">'; // 20221129
										c += "<tbody>";
										c += "<tr>";
										c += '<td style="width: 70%;font-size: 12px;"  valign="top";>';
										c += '<p style="text-align: center;font-size: 12px;">Valor Resumen: ' + g.VALOR_RESUMEN + '</p>';
										c += '<p style="text-align: center;font-size: 12px;">Autorizado Mediante resolución</p>';
										c += '<p style="text-align: center;font-size: 12px;">Nro. 0180050001135/SUNAT</p>';
										c += "</td>";
										c += '<td style="width: 30%;" valign="top";>';
										c += '<Img src="' + url + '" width="75px" height="75px"/>';
										c += "</td>";
										c += "</tr>";
										c += "</tbody>";
										c += "</table>";
										c += '<p style="text-align: center;font-size: 12px;">Representación Impresa de la Guía de Remisión Electrónica</p>';
										c += '<p style="text-align: center;font-size: 12px;">Este documento puede ser validado</p>';
										c += '<p style="text-align: center;font-size: 12px;">en www.redondos.com.pe</p>';

										c += "</body>";
										c += "</html>";
										// console.log(c);
										var params = 'width=' + screen.width;
										params += ', height=' + screen.height;
										params += ', top=0, left=0'
										params += ', fullscreen=yes';
										var y = window.open("", "", params);
										y.document.open();
										y.document.write(c);
										y.document.close();
										y.onload = function () {
											y.focus();
											y.print();
										}.bind(this);
										// y.focus();
										// y.close();

										// y.close();

										this.getView().setBusy(false)
									} catch (e) {
										console.log(e);
										sap.m.MessageToast.show("No se pudo generar el ticke para el atrapado " + t.ID + " - " + t.ID_UBI + " .");
										this.getView().setBusy(false)
									}
								} else if (s.estado === "Error") {
									this.generarMensajeError2(s);
									sap.m.MessageToast.show("No se pudo generar el ticke para el atrapado " + t.ID + " - " + t.ID_UBI + " .");
									this.getView().setBusy(false)
								} else {
									this.generarMensajeError2(s);
									sap.m.MessageToast.show("No se pudo generar el ticke para el atrapado " + t.ID + " - " + t.ID_UBI + " .");
									this.getView().setBusy(false)
								}
							}.bind(this)
						}),
						new sap.m.Button({
							text: "Descargar",
							type: "Emphasized",
							width: "100%",
							icon: "sap-icon://download",
							press: function () {
								dialog.close();
								this.getView().setBusy(true);
								//this.PrintPdfTicket2(s, ""); //MM20240112
								this.convert64Bin(s); // 20221129
							}.bind(this)
						})
					],
					beginButton: new sap.m.Button({
						text: "Cerrar",
						icon: "sap-icon://decline",
						type: "Reject",
						press: function () {
							dialog.close();
						}
					}),
					afterClose: function () {
						dialog.destroy();
					}
				});
				dialog.open();
			},
			PrintPdfTicketA: function (e) {
				var t = e.getSource().getBindingContext().getObject();
				// if (this.idSeccionSAP === "5") {
				// 		var i = "PRINTIM"
				// 	}else if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "2") {
				// 		var i = "PRINTJ"
				// 	}else if (this.idSeccionSAP === "3" && this.idEscenarioSAP === "2") {
				// 		var i = "PRINTJ"
				// 	}  else if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "1") {
				// 		var i = "PRINTV"
				// 	} else {
				// 		var i = "PRINTA"
				// 	}

				this.gGlobalCodigoDestino = null; //20230413

				var i = "PRINTA"
				if (this.idSeccionSAP !== "2") {
					var a = "/DEV/sap/bc/zsd_sist_desp/" + i + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + t.ID + "/" + t.ID_UBI + "/" +
						null + "/" + null + "/" + null;
					this.gGlobalCodigoDestino = null; //20230413
				} else {
					var a = "/DEV/sap/bc/zsd_sist_desp/" + i + "/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" + t.ID + "/" + t.ID_UBI + "/" +
						t.DESTINO + "/" + null + "/" + null;
				}
				this.gGlobalCodigoDestino = t.DESTINO; //20230413
				console.log(a);
				var s = this.funcionAjax(a);

				// CÓDIGO QR // 20221129
				var oTextoQr = s.contenido.ITAB[0].GUIA_CAB[0].CDR;
				console.log(oTextoQr);

				//var baseURL = "http://chart.apis.google.com/chart?cht=qr&chs=250x250&chl=";
				var baseURL = "https://quickchart.io/qr?text="; //MM-20240112
				var allString = oTextoQr;
				var url = baseURL + allString + "&size=250";
				// 20221129

				//this.gGlobalTextoIdSap = i + "-" + this.idSeccionSAP + "-" + this.idEscenarioSAP; //20230413-2

				var dialog = new sap.m.Dialog({
					title: "Acción ticket",
					type: "Message",
					state: "Information",
					icon: "sap-icon://sys-last-page",
					content: [
						new sap.m.Label({
							text: "Seleccione alguna de las dos opciones :",
							width: "100%",
							wrapping: true,
							design: "Standard"
						}),
						new sap.m.Button({
							text: "Imprimir",
							type: "Emphasized",
							width: "100%",
							icon: "sap-icon://print",
							press: function () {
								dialog.close();
								this.getView().setBusy(true);
								if (s.estado === "Exito") {
									try {
										var o = $.sap.getModulePath("DespachoAvesVivas.DespachoAvesVivas", "/css/");
										var d = o + "style2.css";
										var o = s.contenido.ITAB[0].GUIA_DET;
										var r = s.contenido.ITAB[0].GUIA_CAB[0];
										let o_campo_carreta = r.ZZ_CARRETA === undefined ? "" : r.ZZ_CARRETA; //MM-20250717-0053-MEJORA
										let o_campo_tarj_circula = r.ZZ_TARJETA_CIRCULA === undefined ? "" : r.ZZ_TARJETA_CIRCULA; //MM-20250717-0053-MEJORA
										r.DIR_DESTINO = r.DIR_DESTINO;
										var n = "<!DOCTYPE html>";
										n += "<html>";
										n += "<head>";
										n += '<link rel="stylesheet" href="' + d + '" type="text/css" />';
										n += "</head>";
										n += "<body>";
										var imgenFirma = "./imagen/redondos_1.png";
										var ancho = "100";
										var altura = "100";
										n += "</div><div style=float:right>" +
											"<Img src=" + imgenFirma + " width='" + ancho + "px' height='" + altura + "px'/>" +
											"</div>";
										n += '<p style="text-align: center;font-size: 12px;">' + r.RAZON_SOCIAL + "</p>";
										n += '<p style="text-align: center;font-size: 12px;">' + r.DIR_RAZON_SOCIAL + "</p>";
										var d = r.FECHA_GUIA;
										var l = d.substring(0, 4);
										var g = d.substring(4, 6);
										var c = d.substring(6, 8);
										d = l + "-" + g + "-" + c;
										n += '<p style="text-align: center;font-size: 12px;">' + r.RUC_RAZON_SOCIAL + "</p>";
										n += '<p style="text-align: center;font-size: 12px;">' + d + "</p>";
										n += "<hr>";
										n += '<p style="text-align: center;font-size: 12px;">GUÍA DE REMISIÓN ELECTRÓNICA</p>';
										n += '<p style="text-align: center;font-size: 12px;">' + r.SERIE_CORRELATIVO + "</p>";
										n += "<hr>";
										n += '<table style="width: 100%;">';
										n += "<tbody>";
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Fecha de entrega de bienes al transportista</span>';
										n += "<br>";
										n += "</td>";
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											this.fechaFormato(r.FECHA_ENT_BIENES) + "</span>"; //20230413 AHORA
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										n += "<tr>";
										//20230413
										n +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Dirección Partida</span>';
										n += "<br>";
										n += "</td>";
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											r.DIR_PARTIDA + "</span>";
										n += "</tr>";
										n += "<tr>";
										//20230413
										n +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Destinatario</span>';
										n += "<br>";
										n += "</td>";
										//20230413-2
										console.log(this.gGlobalTextoIdSap);
										console.log(this.gGlobalCodigoDestino);
										var oVariableDesCod1 = "";
										if (this.gGlobalTextoIdSap === "CAPAVBU-2-2") {
											if (this.gGlobalCodigoDestino === "B011") {
												oVariableDesCod1 = r.DESTINATARIO;
											} else {
												oVariableDesCod1 = "REDONDOS S.A";
											}
										} else {
											oVariableDesCod1 = r.DESTINATARIO;
										}
										//20230413-2
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											oVariableDesCod1 + "</span>"; //20230413-2
										n += "</tr>";
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Dirección Destino</span>';
										n += "<br>";
										n += "</td>";
										//20230413
										console.log(this.gGlobalTextoIdSap);
										console.log(this.gGlobalCodigoDestino);
										var oVariableDesMot1 = "";
										if (this.gGlobalTextoIdSap === "CAPAVBU-2-2") {
											if (this.gGlobalCodigoDestino === "B011") {
												oVariableDesMot1 = r.DIR_PARTIDA;
											} else {
												//oVariableDesMot1 = r.DIR_DESTINO;
												oVariableDesMot1 = r.DIR_BALANZA; //20230413-2
											}
										} else if (this.gGlobalTextoIdSap === "PESJABU-1-2" || this.gGlobalTextoIdSap === "PESJABU-3-2") {
											oVariableDesMot1 = r.DIR_PARTIDA;
										} else {
											oVariableDesMot1 = r.DIR_DESTINO;
										}
										//20230413
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											oVariableDesMot1 + "</span>"; //20230413
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">RUC Destinatario</span>';
										n += "<br>";
										n += "</td>";
										//20230413-2
										console.log(this.gGlobalTextoIdSap);
										console.log(this.gGlobalCodigoDestino);
										var oVariableDesClt1 = "";
										if (this.gGlobalTextoIdSap === "CAPAVBU-2-2") {
											if (this.gGlobalCodigoDestino === "B011") {
												oVariableDesClt1 = r.RUC_CLIENTE;
											} else {
												oVariableDesClt1 = "20221084684";
											}
										} else {
											oVariableDesClt1 = r.RUC_CLIENTE;
										}
										//20230413-2
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											oVariableDesClt1 + "</span>";
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Transportista&nbsp;</span>';
										n += "<br>";
										n += "</td>";
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											r.TRANSPORTISTA + "</span>";
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">RUC Transportista</span>';
										n += "<br>";
										n += "</td>";
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											r.RUC_TRANSPORTISTA + "</span>";
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Placa Vehículo</span>';
										n += "<br>";
										n += "</td>";
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											r.PLACA_VEHICULO + "</span>";
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Placa Carreta</span>';
										n += "<br>";
										n += "</td>";
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											r.PLACA_CARRETA + "</span>";
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Cert.Insc.Mic.Nro</span>';
										n += "<br>";
										n += "</td>";
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											r.CERT_INSCRIP + "</span>";
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Nro. Licencia</span>';
										n += "<br>";
										n += "</td>";
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											r.NRO_LICENCIA + "</span>";
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Chofer</span>';
										n += "<br>";
										n += "</td>";
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											r.CHOFER + "</span>";
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Motivo</span>';
										n += "<br>";
										n += "</td>";
										//20230413
										console.log(this.gGlobalTextoIdSap);
										console.log(this.gGlobalCodigoDestino);
										var oVariableDesMot2 = "";
										if (this.gGlobalTextoIdSap === "CAPAVBU-2-2") {
											if (this.gGlobalCodigoDestino === "B011") {
												oVariableDesMot2 = "OTROS - CONTROL INTERNO";
											} else {
												//oVariableDesMot2 = r.MOTIVO; //20230413-2
												oVariableDesMot2 = "TRASLADO ENTRE ESTABLECIMIENTOS DE UNA MISMA EMPRESA"; //20230413-2
											}
										} else if (this.gGlobalTextoIdSap === "PESJABU-1-2" || this.gGlobalTextoIdSap === "PESJABU-3-2") {
											oVariableDesMot2 = "OTROS - CONTROL INTERNO";
										} else {
											oVariableDesMot2 = r.MOTIVO;
										}
										//20230413
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											oVariableDesMot2 + "</span>"; //20230413
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										if (this.idSeccionSAP !== "5") {
											n += "<tr>";
											n +=
												'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Granja</span>';
											n += "<br>";
											n += "</td>";
											n +=
												'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
												r.GRANJA + "</span> ";
											n += "<br>";
											n += "</td>";
											n += "</tr>"
										}
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Orden de ingreso</span>';
										n += "<br>";
										n += "</td>";
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											r.ORDEN_INGRESO + "</span>";
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										/* MM-20250717-0053-MEJORA */
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Nro. Carreta</span>';
										n += "<br>";
										n += "</td>";
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											o_campo_carreta + "</span>";
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										n += "<tr>";
										n +=
											'<td style="width: 26.3339%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Tarj. Circulación</span>';
										n += "<br>";
										n += "</td>";
										n +=
											'<td style="width: 73.494%;"  valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
											o_campo_tarj_circula + "</span>";
										n += "<br>";
										n += "</td>";
										n += "</tr>";
										/* MM-20250717-0053-MEJORA */
										n += "</tbody>";
										n += "</table>";
										n += "<hr>";
										n += '<table style="width: 100%;">';
										n += "<tbody>";
										n += "<tr>";
										n += '<td style="width: 13.0809%;">';
										n += '<div style="text-align: center;font-size: 12px;">Cantidad</div>';
										n += "</td>";
										n += '<td style="width: 8.6059%;">';
										n += '<div style="text-align: center;font-size: 12px;">Unidad</div>';
										n += "</td>";
										n += '<td style="width: 22.031%;">';
										n += '<div style="text-align: center;font-size: 12px;">Código</div>';
										n += "</td>";
										n += '<td style="width: 55.7659%;">';
										n += '<div style="text-align: center;font-size: 12px;">Descripción</div>';
										n += "</td>";
										n += "</tr>";
										n += "</tbody>";
										n += "</table>";
										n += "<hr>";
										n += '<table style="width: 100%;">';
										n += "<tbody>";
										for (var b = 0; b < o.length; b++) {
											n += "<tr>";
											n += '<td style="width: 13.0809%;font-size: 12px;">';
											n += '<div style="text-align: center;">' + o[b].CANTIDAD.trim() + "</div>";
											n += "</td>";
											n += '<td style="width: 8.6059%;font-size: 12px;">';
											n += '<div style="text-align: center;">' + o[b].UM + "</div>";
											n += "</td>";
											n += '<td style="width: 22.031%;font-size: 12px;">';
											n += '<div style="text-align: center;">' + o[b].CODIGO + "</div>";
											n += "</td>";
											n += '<td style="width: 55.7659%;font-size: 12px;">';
											n += '<div style="text-align: center;">' + o[b].DESCRIPCION + "</div>";
											n += "</td>";
											n += "</tr>";
										}
										n += "</tbody>";
										n += "</table>";
										n += '<table style="width: 100%;">';
										n += "<tbody>";
										n += "<tr>";
										var titulo = this.getView().byId("idPesadaTitulo").getText();
										if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "1" && titulo === "Listado Pesada Final") {
											n += '<td style="width: 28.2272%;font-size: 12px;"  valign="top";>Peso Facturar [kg]:';
										} else {
											n += '<td style="width: 28.2272%;font-size: 12px;"  valign="top";>Peso Total Aprox. [kg]:';
										}

										n += "<br>";
										n += "</td>";
										n += '<td style="width: 71.6007%;font-size: 12px;"  valign="top";>' + r.PESO_TOTAL_APROX + "</td>";
										n += "</tr>";
										if (this.idSeccionSAP !== "5") {
											n += "<tr>";
											n += '<td style="width: 28.2272%;font-size: 12px;"  valign="top";>Precintos: ';
											n += "<br>";
											n += "</td>";
											n += '<td style="width: 71.6007%;font-size: 12px;"  valign="top";>' + r.PRECINTOS + "</td>";
											n += "</tr>";
										}
										n += "</tbody>";
										n += "</table>";
										n += '<hr>';

										// n += '<table style="width: 100%;">';
										// n += '<tbody>';
										// n += '<tr>';
										// n +=
										// 	'<td style="width: 26.3339%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">Valor Resumen</span>';
										// n += '<br>';
										// n += '</td>';
										// n +=
										// 	'<td style="width: 73.494%;" valign="top";><span style="color: rgb(0, 0, 0); font-family: &quot;Times New Roman&quot;; font-size: 12px; font-style: normal; font-variant-ligatures: normal; font-variant-caps: normal; font-weight: 400; letter-spacing: normal; orphans: 2; text-align: start; text-indent: 0px; text-transform: none; white-space: normal; widows: 2; word-spacing: 0px; -webkit-text-stroke-width: 0px; text-decoration-style: initial; text-decoration-color: initial; display: inline !important; float: none;">: ' +
										// 	r.VALOR_RESUMEN + '</span>';
										// n += '<br>';
										// n += '</td>';
										// n += '</tr>';
										// n += '</tbody>';
										// n += '</table>';

										//n += '<p style="text-align: center;font-size: 12px;">Valor Resumen: ' + r.VALOR_RESUMEN + '</p>';
										//n += '<p style="text-align: center;font-size: 12px;">Autorizado Mediante resolución</p>';
										//n += '<p style="text-align: center;font-size: 12px;">Nro. 0180050001135/SUNAT</p>';
										n += '<table style="width: 100%;">'; // 20221129
										n += "<tbody>";
										n += "<tr>";
										n += '<td style="width: 70%;font-size: 12px;"  valign="top";>';
										n += '<p style="text-align: center;font-size: 12px;">Valor Resumen: ' + r.VALOR_RESUMEN + '</p>';
										n += '<p style="text-align: center;font-size: 12px;">Autorizado Mediante resolución</p>';
										n += '<p style="text-align: center;font-size: 12px;">Nro. 0180050001135/SUNAT</p>';
										n += "</td>";
										n += '<td style="width: 30%;" valign="top";>';
										n += '<Img src="' + url + '" width="75px" height="75px"/>';
										n += "</td>";
										n += "</tr>";
										n += "</tbody>";
										n += "</table>";
										n += '<p style="text-align: center;font-size: 12px;">Representación Impresa de la Guía de Remisión Electrónica</p>';
										n += '<p style="text-align: center;font-size: 12px;">Este documento puede ser validado</p>';
										n += '<p style="text-align: center;font-size: 12px;">en www.redondos.com.pe</p>';
										n += "</body>";
										n += "</html>";
										console.log(n);
										var params = 'width=' + screen.width;
										params += ', height=' + screen.height;
										params += ', top=0, left=0'
										params += ', fullscreen=yes';
										var y = window.open("", "", params);
										y.document.open();
										y.document.write(n);
										y.document.close();
										y.onload = function () {
											y.focus();
											y.print();
										}.bind(this);

										// var u = window.open("", "", params);
										// u.document.open();
										// u.document.write(n);
										// u.document.close();
										// u.focus();
										// u.print();
										// u.close();
										this.getView().setBusy(false)
									} catch (e) {
										sap.m.MessageToast.show("No se pudo generar el ticke para el atrapado " + t.ID + " - " + t.ID_UBI + " .");
										this.getView().setBusy(false)
									}
								} else if (s.estado === "Error") {
									this.generarMensajeError2(s);
									sap.m.MessageToast.show("No se pudo generar el ticke para el atrapado " + t.ID + " - " + t.ID_UBI + " .");
									this.getView().setBusy(false)
								} else {
									this.generarMensajeError2(s);
									sap.m.MessageToast.show("No se pudo generar el ticke para el atrapado " + t.ID + " - " + t.ID_UBI + " .");
									this.getView().setBusy(false)
								}
							}.bind(this)
						}),
						new sap.m.Button({
							text: "Descargar",
							type: "Emphasized",
							width: "100%",
							icon: "sap-icon://download",
							press: function () {
								dialog.close();
								this.getView().setBusy(true);
								//this.PrintPdfTicket2(s, ""); //MM20240112
								this.convert64Bin(s); // 20221129
							}.bind(this)
						})
					],
					beginButton: new sap.m.Button({
						text: "Cerrar",
						icon: "sap-icon://decline",
						type: "Reject",
						press: function () {
							dialog.close();
						}
					}),
					afterClose: function () {
						dialog.destroy();
					}
				});
				dialog.open();
			},
			// Insert 20221129
			convert64Bin: function (objeto) { // 20221129
				var that = this;
				var oTextoQr = objeto.contenido.ITAB[0].GUIA_CAB[0].CDR;
				console.log(oTextoQr);
				//var baseURL = "http://chart.apis.google.com/chart?cht=qr&chs=250x250&chl=";
				var baseURL = "https://quickchart.io/qr?text=";
				var allString = oTextoQr;
				var url_QR = baseURL + allString + "&size=250";
				var Spliturl = url_QR;
				var split = Spliturl;//.slice(0, 169);//gmt 02/12/2022
				//var Parameters = Spliturl.split("chl=");
				//var values = Parameters[1];
				//var Fianlvalues = values.split("/");
				var variable64bin = "0";


				/* ------- URL converstion to base64_data ------*/

				var convertImgToDataURLviaCanvas = function (url, callback) {
					var img = new Image();
					img.crossOrigin = 'Anonymous';
					img.onload = function () {
						var canvas = document.createElement('CANVAS');
						var ctx = canvas.getContext('2d');
						var dataURL;
						canvas.height = this.height;
						canvas.width = this.width;
						ctx.drawImage(this, 0, 0);
						dataURL = canvas.toDataURL("image/jpeg", 1);
						callback(dataURL);
						canvas = null;
					};
					img.src = url;
				};

				convertImgToDataURLviaCanvas(split, function (base64_data) {
					console.log(base64_data);
					variable64bin = base64_data;
					console.log("BASE64BINAQUI");
					that.PrintPdfTicket2(objeto, base64_data);

					//console.log("BASE64BIN");
					//console.log(this.pdfbin);

				});
			},
			// Insert 20221129
			PrintPdfTicket2: function (objeto, base64_data) { // 20221129
				var objetoCab = objeto.contenido.ITAB[0].GUIA_CAB[0];
				console.log(objeto);
				console.log(objetoCab);
				console.log(base64_data);
				try {
					var objetoDet = objeto.contenido.ITAB[0].GUIA_DET;
					var objetoCab = objeto.contenido.ITAB[0].GUIA_CAB[0];
					objetoCab.DIR_DESTINO = objetoCab.DIR_DESTINO;
					// console.log(objetoCab.RAZON_SOCIAL);
					var data = [
						[1.0, 199.6],
						[2.0, 205.05],
						[3.0, 283.6],
						[4.0, 220.15],
						[5.0, 313.05]
					];
					var doc = new jsPDF({
						orientation: 'p',
						format: 'a6'
					})
					doc.setFont("terminal");
					doc.setFontSize(8);
					// var textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('Hola Mundo!') * doc.internal.getFontSize() /
					// 	doc.internal.scaleFactor)) / 2;
					// var pageHeight = doc.internal.pageSize.height;
					// var vertical = 340;
					// if (vertical >= pageHeight) {
					// 	doc.addPage();
					// 	vertical = 20;
					// }
					// doc.text(textWidth, vertical, "Hola Mundo!");
					// doc.save("mipdf.pdf");

					var textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('' + objetoCab.RAZON_SOCIAL) * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('' + objetoCab.RAZON_SOCIAL, textWidth, 10);
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('' + objetoCab.DIR_RAZON_SOCIAL) * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('' + objetoCab.DIR_RAZON_SOCIAL, textWidth, 14);
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('' + objetoCab.RUC_RAZON_SOCIAL) * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('' + objetoCab.RUC_RAZON_SOCIAL, textWidth, 18);
					var fecha = objetoCab.FECHA_GUIA;
					var ano = fecha.substring(0, 4);
					var mes = fecha.substring(4, 6);
					var dia = fecha.substring(6, 8);
					fecha = dia + "-" + mes + "-" + ano;
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth(fecha) * doc.internal.getFontSize() / doc.internal.scaleFactor)) /
						2;
					doc.text(fecha, textWidth, 22);
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('-------------------------------------------------------') *
						doc.internal.getFontSize() / doc.internal.scaleFactor)) / 2;
					doc.text('-------------------------------------------------------', textWidth, 26);
					doc.text('-------------------------------------------------------', textWidth, 38);
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('GUÍA DE REMISIÓN ELECTRÓNICA') * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('GUÍA DE REMISIÓN ELECTRÓNICA', textWidth, 30);
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('' + objetoCab.SERIE_CORRELATIVO) * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('' + objetoCab.SERIE_CORRELATIVO, textWidth, 34);
					var saltoLinea = 42;
					var pageHeight = doc.internal.pageSize.height;
					pageHeight = pageHeight - 10;
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					doc.text('Fecha de entrega de bienes al transportista', 4, 42); //20230413 AHORA
					var splitTitle = doc.splitTextToSize(': ' + this.fechaFormato2(objetoCab.FECHA_ENT_BIENES), 68); //20230413
					doc.text(splitTitle, 54, 42);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else if (splitTitle.length === 2) {
						saltoLinea += 6;
					} else if (splitTitle.length === 3) {
						saltoLinea += 10;
					} else if (splitTitle.length === 4) {
						saltoLinea += 13;
					} else {
						saltoLinea += 17;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					//20230413
					splitTitle = doc.splitTextToSize(': ' + objetoCab.DIR_PARTIDA, 68);
					doc.text('Dirección Partida     ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else if (splitTitle.length === 2) {
						saltoLinea += 6;
					} else if (splitTitle.length === 3) {
						saltoLinea += 10;
					} else if (splitTitle.length === 4) {
						saltoLinea += 13;
					} else {
						saltoLinea += 17;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}
					//20230413

					//splitTitle = doc.splitTextToSize(': ' + objetoCab.DESTINATARIO, 68); //20230413-2
					//20230413-2
					console.log(this.gGlobalTextoIdSap);
					console.log(this.gGlobalCodigoDestino);
					if (this.gGlobalTextoIdSap === "CAPAVBU-2-2") {
						if (this.gGlobalCodigoDestino === "B011") {
							splitTitle = doc.splitTextToSize(': ' + objetoCab.DESTINATARIO, 68);
						} else {
							splitTitle = doc.splitTextToSize(': ' + "REDONDOS S.A", 68);
						}
					} else {
						splitTitle = doc.splitTextToSize(': ' + objetoCab.DESTINATARIO, 68);
					}
					//20230413-2
					doc.text('Destinatario     ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else if (splitTitle.length === 2) {
						saltoLinea += 6;
					} else if (splitTitle.length === 3) {
						saltoLinea += 10;
					} else if (splitTitle.length === 4) {
						saltoLinea += 13;
					} else {
						saltoLinea += 17;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}
					//splitTitle = doc.splitTextToSize(': ' + objetoCab.DIR_DESTINO, 68); //20230413
					//20230413
					console.log(this.gGlobalTextoIdSap);
					console.log(this.gGlobalCodigoDestino);
					if (this.gGlobalTextoIdSap === "CAPAVBU-2-2") {
						if (this.gGlobalCodigoDestino === "B011") {
							splitTitle = doc.splitTextToSize(': ' + objetoCab.DIR_PARTIDA, 68);
						} else {
							//splitTitle = doc.splitTextToSize(': ' + objetoCab.DIR_DESTINO, 68) 
							splitTitle = doc.splitTextToSize(': ' + objetoCab.DIR_BALANZA, 68); //20230413
						}
					} else if (this.gGlobalTextoIdSap === "PESJABU-1-2" || this.gGlobalTextoIdSap === "PESJABU-3-2") {
						splitTitle = doc.splitTextToSize(': ' + objetoCab.DIR_PARTIDA, 68);
					} else {
						splitTitle = doc.splitTextToSize(': ' + objetoCab.DIR_DESTINO, 68);
					}
					//20230413
					doc.text('Dirección Destino', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else if (splitTitle.length === 2) {
						saltoLinea += 6;
					} else if (splitTitle.length === 3) {
						saltoLinea += 10;
					} else if (splitTitle.length === 4) {
						saltoLinea += 13;
					} else {
						saltoLinea += 17;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					//splitTitle = doc.splitTextToSize(': ' + objetoCab.RUC_CLIENTE, 68); //20230413-2
					//20230413-2
					console.log(this.gGlobalTextoIdSap);
					console.log(this.gGlobalCodigoDestino);
					if (this.gGlobalTextoIdSap === "CAPAVBU-2-2") {
						if (this.gGlobalCodigoDestino === "B011") {
							splitTitle = doc.splitTextToSize(': ' + objetoCab.RUC_CLIENTE, 68);
						} else {
							splitTitle = doc.splitTextToSize(': ' + "20221084684", 68);
						}
					} else {
						splitTitle = doc.splitTextToSize(': ' + objetoCab.RUC_CLIENTE, 68);
					}
					//20230413-2
					doc.text('RUC Destinatario      ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else if (splitTitle.length === 2) {
						saltoLinea += 6;
					} else if (splitTitle.length === 3) {
						saltoLinea += 10;
					} else if (splitTitle.length === 4) {
						saltoLinea += 13;
					} else {
						saltoLinea += 17;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.TRANSPORTISTA, 68);
					doc.text('Transportista    ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else if (splitTitle.length === 2) {
						saltoLinea += 6;
					} else if (splitTitle.length === 3) {
						saltoLinea += 10;
					} else if (splitTitle.length === 4) {
						saltoLinea += 13;
					} else {
						saltoLinea += 17;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.RUC_TRANSPORTISTA, 68);
					doc.text('RUC Transportista', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.PLACA_VEHICULO, 68);
					doc.text('Placa Vehículo   ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.PLACA_CARRETA, 68);
					doc.text('Placa Carreta    ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.CERT_INSCRIP, 68);
					doc.text('Cert.Insc.Mic.Nro', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.NRO_LICENCIA, 68);
					doc.text('Nro. Licencia    ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.CHOFER, 68);
					doc.text('Chofer           ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					//splitTitle = doc.splitTextToSize(': ' + objetoCab.MOTIVO, 68); //20230413
					//20230413
					console.log(this.gGlobalTextoIdSap);
					console.log(this.gGlobalCodigoDestino);
					if (this.gGlobalTextoIdSap === "CAPAVBU-2-2") {
						if (this.gGlobalCodigoDestino === "B011") {
							splitTitle = doc.splitTextToSize(': ' + 'OTROS - CONTROL INTERNO', 68);
						} else {
							//splitTitle = doc.splitTextToSize(': ' + objetoCab.MOTIVO, 68)
							splitTitle = doc.splitTextToSize(': ' + "TRASLADO ENTRE ESTABLECIMIENTOS DE UNA MISMA EMPRESA", 68) //20230413-2
						}
					} else if (this.gGlobalTextoIdSap === "PESJABU-1-2" || this.gGlobalTextoIdSap === "PESJABU-3-2") {
						splitTitle = doc.splitTextToSize(': ' + 'OTROS - CONTROL INTERNO', 68);
					} else {
						splitTitle = doc.splitTextToSize(': ' + objetoCab.MOTIVO, 68);
					}
					//20230413
					doc.text('Motivo           ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					var titulo = this.getView().byId("idPesadaTitulo").getText();
					//if (this.idSeccionSAP !== "5") {
					//if (titulo !== "Listado Pesada Final" || this.idSeccionSAP !== "1") {
					splitTitle = doc.splitTextToSize(': ' + objetoCab.GRANJA, 68);
					doc.text('Granja           ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}
					//}
					//}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.ORDEN_INGRESO, 68);
					doc.text('Orden de ingreso      ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					/* MM-20250717-0053-MEJORA */
					let o_campo_carreta = objetoCab.ZZ_CARRETA === undefined ? "" : objetoCab.ZZ_CARRETA; //MM-20250717-0053-MEJORA
					splitTitle = doc.splitTextToSize(': ' + o_campo_carreta, 68);
					doc.text('Nro. Carreta      ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					let o_campo_tarj_circula = objetoCab.ZZ_TARJETA_CIRCULA === undefined ? "" : objetoCab.ZZ_TARJETA_CIRCULA; //MM-20250717-0053-MEJORA
					splitTitle = doc.splitTextToSize(': ' + o_campo_tarj_circula, 68);
					doc.text('Tarj. Circulación      ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}
					/* MM-20250717-0053-MEJORA */

					doc.text('--------------------------------------------------------------------------------------------------------------------',
						4, saltoLinea);
					saltoLinea += 4;
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}
					doc.text('Cantidad   Unidad', 4, saltoLinea);
					doc.text('Código', 30, saltoLinea);
					doc.text('Descripción', 65, saltoLinea);
					var linea = saltoLinea;
					var linea2 = saltoLinea;
					for (var d = 0; d < objetoDet.length; d++) {
						splitTitle = doc.splitTextToSize(': ' + objetoDet[d].DESCRIPCION, 50);
						if (splitTitle.length === 1) {
							linea += 4;
							// linea2 += 8;
							linea2 += 4;
						} else {
							linea += 6;
							// linea2 += 10;
							linea2 += 6;
						}
						if (linea2 >= pageHeight) {
							doc.addPage();
							linea2 = 10;
						}
						// doc.text('--------------------------------------------------------------------------------------------------------------------',
						// 	4, linea);
						doc.text(objetoDet[d].CANTIDAD.trim(), 4, linea2);
						doc.text(objetoDet[d].UM, 18, linea2);
						doc.text(objetoDet[d].CODIGO, 28, linea2);
						doc.text(objetoDet[d].DESCRIPCION, 53, linea2);

					}
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					var pesoTotalAprox = objetoCab.PESO_TOTAL_APROX;
					if (pesoTotalAprox === null || pesoTotalAprox === undefined || pesoTotalAprox === "") {
						pesoTotalAprox = 0;
					}
					var titulo = this.getView().byId("idPesadaTitulo").getText();
					if (this.idSeccionSAP === "1" && this.idEscenarioSAP === "1" && titulo === "Listado Pesada Final") {
						doc.text('Peso Facturar [kg]: ' + parseFloat(pesoTotalAprox.toString()).toFixed(2), 4, linea2);
					} else {
						doc.text('Peso Total Aprox. [kg]: ' + parseFloat(pesoTotalAprox.toString()).toFixed(2), 4, linea2);
					}
					if (this.idSeccionSAP !== "5") {
						linea2 += 4;
						if (linea2 >= pageHeight) {
							doc.addPage();
							linea2 = 10;
						}
						doc.text('Precintos: ' + objetoCab.PRECINTOS.replace(/(\r\n|\n|\r)/gm, " "), 4, linea2);
					}
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					doc.text('--------------------------------------------------------------------------------------------------------------------',
						4, linea2);
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('Valor Resumen: ' + objetoCab.VALOR_RESUMEN) * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('Valor Resumen: ' + objetoCab.VALOR_RESUMEN, textWidth, linea2);
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('Autorizado Mediante resolución') * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('Autorizado Mediante resolución', textWidth, linea2);
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('Nro. 0180050001135/SUNAT') * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('Nro. 0180050001135/SUNAT', textWidth, linea2);
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('Representación Impresa de la Guía de Remisión Electrónica') *
						doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('Representación Impresa de la Guía de Remisión Electrónica', textWidth, linea2);
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('Este documento puede ser validado') * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('Este documento puede ser validado', textWidth, linea2);
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					//doc.addPage();
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('en www.redondos.com.pe') * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('en www.redondos.com.pe', textWidth, linea2);
					var lineaqr = linea2 + 5;
					if (lineaqr >= pageHeight) {
						doc.addPage();
						lineaqr = 10;
					}
					doc.addImage(base64_data, "JPG", 37, lineaqr, 30, 30); // 20221129

					// 							if(this.idSeccionSAP === "5"){
					// 								doc.save('insumo_' + objetoEvt.ID + '_' + objetoEvt.ID_UBI + '.pdf');
					// 							}else if(this.idSeccionSAP === "2"){
					// 								doc.save('embarque_' + objetoEvt.ID + '_' + objetoEvt.ID_UBI + '.pdf');
					// 							}else{
					// 					doc.save('atrapado_' + objetoEvt.ID + '_' + objetoEvt.ID_UBI + '.pdf');
					// 							}
					// objetoEvt 
					doc.save(objetoCab.SERIE_CORRELATIVO + ".pdf");
					// doc.output('dataurlnewwindow');
					this.getView().setBusy(false);

				} catch (err) {
					console.log(err);
					console.log(base64_data);

					sap.m.MessageToast.show("No se pudo generar el ticket para el registro actual.");
					this.getView().setBusy(false);
				}

			},
			PrintPdfBase64: function (objeto, dialog, objetoEvt, vector, id2, textoMensaje) {
				console.log("PrintPdfBase64");
				var model = this.getView().getModel();
				this.getView().setBusy(true);
				try {
					var objetoDet = objeto.contenido.ITAB[0].GUIA_DET;
					var objetoCab = objeto.contenido.ITAB[0].GUIA_CAB[0];
					console.log(objeto);
					// console.log(objetoCab.RAZON_SOCIAL);
					var data = [
						[1.0, 199.6],
						[2.0, 205.05],
						[3.0, 283.6],
						[4.0, 220.15],
						[5.0, 313.05]
					];
					var doc = new jsPDF({
						orientation: 'p',
						format: 'a6'
					})
					doc.setFont("terminal");
					doc.setFontSize(8);
					// var textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('Hola Mundo!') * doc.internal.getFontSize() /
					// 	doc.internal.scaleFactor)) / 2;
					// var pageHeight = doc.internal.pageSize.height;
					// var vertical = 340;
					// if (vertical >= pageHeight) {
					// 	doc.addPage();
					// 	vertical = 20;
					// }
					// doc.text(textWidth, vertical, "Hola Mundo!");
					// doc.save("mipdf.pdf");

					var textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('' + objetoCab.RAZON_SOCIAL) * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('' + objetoCab.RAZON_SOCIAL, textWidth, 10);
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('' + objetoCab.DIR_RAZON_SOCIAL) * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('' + objetoCab.DIR_RAZON_SOCIAL, textWidth, 14);
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('' + objetoCab.RUC_RAZON_SOCIAL) * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('' + objetoCab.RUC_RAZON_SOCIAL, textWidth, 18);
					var fecha = objetoCab.FECHA_GUIA;
					console.log(fecha);
					var ano = fecha.substring(0, 4);
					var mes = fecha.substring(4, 6);
					var dia = fecha.substring(6, 8);
					fecha = dia + "-" + mes + "-" + ano;
					console.log(fecha);
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth(fecha) * doc.internal.getFontSize() / doc.internal.scaleFactor)) /
						2;
					doc.text(fecha, textWidth, 22);
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('-------------------------------------------------------') *
						doc.internal.getFontSize() / doc.internal.scaleFactor)) / 2;
					doc.text('-------------------------------------------------------', textWidth, 26);
					doc.text('-------------------------------------------------------', textWidth, 38);
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('GUÍA DE REMISIÓN ELECTRÓNICA') * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('GUÍA DE REMISIÓN ELECTRÓNICA', textWidth, 30);
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('' + objetoCab.SERIE_CORRELATIVO) * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('' + objetoCab.SERIE_CORRELATIVO, textWidth, 34);
					var saltoLinea = 42;
					var pageHeight = doc.internal.pageSize.height;
					pageHeight = pageHeight - 10;
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					doc.text('Dirección Partida', 4, 42);
					var splitTitle = doc.splitTextToSize(': ' + objetoCab.DIR_PARTIDA, 68);
					doc.text(splitTitle, 32, 42);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else if (splitTitle.length === 2) {
						saltoLinea += 6;
					} else if (splitTitle.length === 3) {
						saltoLinea += 8;
					} else if (splitTitle.length === 4) {
						saltoLinea += 12;
					} else {
						saltoLinea += 16;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.DESTINATARIO, 68);
					doc.text('Destinatario     ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else if (splitTitle.length === 2) {
						saltoLinea += 6;
					} else if (splitTitle.length === 3) {
						saltoLinea += 8;
					} else if (splitTitle.length === 4) {
						saltoLinea += 12;
					} else {
						saltoLinea += 16;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.DIR_DESTINO, 68);
					doc.text('Dirección Destino', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else if (splitTitle.length === 2) {
						saltoLinea += 6;
					} else if (splitTitle.length === 3) {
						saltoLinea += 8;
					} else if (splitTitle.length === 4) {
						saltoLinea += 12;
					} else {
						saltoLinea += 16;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.RUC_CLIENTE, 68);
					doc.text('RUC Destinatario      ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else if (splitTitle.length === 2) {
						saltoLinea += 6;
					} else {
						saltoLinea += 8;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.TRANSPORTISTA, 68);
					doc.text('Transportista    ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else if (splitTitle.length === 2) {
						saltoLinea += 6;
					} else {
						saltoLinea += 8;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.RUC_TRANSPORTISTA, 68);
					doc.text('RUC Transportista', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.PLACA_VEHICULO, 68);
					doc.text('Placa Vehículo   ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.PLACA_CARRETA, 68);
					doc.text('Placa Carreta    ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.CERT_INSCRIP, 68);
					doc.text('Cert.Insc.Mic.Nro', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.NRO_LICENCIA, 68);
					doc.text('Nro. Licencia    ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.CHOFER, 68);
					doc.text('Chofer           ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.MOTIVO, 68);
					doc.text('Motivo           ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					var titulo = this.getView().byId("idPesadaTitulo").getText();
					if (this.idSeccionSAP !== "5") {
						if (titulo !== "Listado Pesada Final" || this.idSeccionSAP !== "1") {
							splitTitle = doc.splitTextToSize(': ' + objetoCab.GRANJA, 68);
							doc.text('Granja           ', 4, saltoLinea);
							doc.text(splitTitle, 32, saltoLinea);
							if (splitTitle.length === 1) {
								saltoLinea += 4;
							} else {
								saltoLinea += 6;
							}
							if (saltoLinea >= pageHeight) {
								doc.addPage();
								saltoLinea = 10;
							}
						}
					}

					splitTitle = doc.splitTextToSize(': ' + objetoCab.ORDEN_INGRESO, 68);
					doc.text('Orden de ingreso      ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					/* MM-20250717-0053-MEJORA */
					let o_campo_carreta = objetoCab.ZZ_CARRETA === undefined ? "" : objetoCab.ZZ_CARRETA; //MM-20250717-0053-MEJORA
					splitTitle = doc.splitTextToSize(': ' + o_campo_carreta, 68);
					doc.text('Orden de ingreso      ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}

					let o_campo_tarj_circula = objetoCab.ZZ_TARJETA_CIRCULA === undefined ? "" : objetoCab.ZZ_TARJETA_CIRCULA; //MM-20250717-0053-MEJORA
					splitTitle = doc.splitTextToSize(': ' + o_campo_tarj_circula, 68);
					doc.text('Orden de ingreso      ', 4, saltoLinea);
					doc.text(splitTitle, 32, saltoLinea);
					if (splitTitle.length === 1) {
						saltoLinea += 4;
					} else {
						saltoLinea += 6;
					}
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}
					/* MM-20250717-0053-MEJORA */

					doc.text('--------------------------------------------------------------------------------------------------------------------',
						4, saltoLinea);
					saltoLinea += 4;
					if (saltoLinea >= pageHeight) {
						doc.addPage();
						saltoLinea = 10;
					}
					doc.text('Cantidad Unidad', 4, saltoLinea);
					doc.text('Código', 30, saltoLinea);
					doc.text('Descripción', 65, saltoLinea);
					var linea = saltoLinea;
					var linea2 = saltoLinea;
					for (var d = 0; d < objetoDet.length; d++) {
						splitTitle = doc.splitTextToSize(': ' + objetoDet[d].DESCRIPCION, 50);
						if (splitTitle.length === 1) {
							linea += 4;
							// linea2 += 8;
							linea2 += 4;
						} else {
							linea += 6;
							// linea2 += 10;
							linea2 += 6;
						}
						if (linea2 >= pageHeight) {
							doc.addPage();
							linea2 = 10;
						}
						// doc.text('--------------------------------------------------------------------------------------------------------------------',
						// 	4, linea);
						doc.text(objetoDet[d].CANTIDAD.trim(), 4, linea2);
						doc.text(objetoDet[d].UM, 17, linea2);
						doc.text(objetoDet[d].CODIGO, 28, linea2);
						doc.text(objetoDet[d].DESCRIPCION, 58, linea2);

					}
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					var pesoTotalAprox = objetoCab.PESO_TOTAL_APROX;
					if (pesoTotalAprox === null || pesoTotalAprox === undefined || pesoTotalAprox === "") {
						pesoTotalAprox = 0;
					}
					doc.text('Peso Total Aprox. [kg]: ' + parseFloat(pesoTotalAprox.toString()).toFixed(2), 4, linea2);
					if (this.idSeccionSAP !== "5") {
						linea2 += 4;
						if (linea2 >= pageHeight) {
							doc.addPage();
							linea2 = 10;
						}
						doc.text('Precintos: ' + objetoCab.PRECINTOS.replace(/(\r\n|\n|\r)/gm, " "), 4, linea2);
					}
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					doc.text('--------------------------------------------------------------------------------------------------------------------',
						4, linea2);
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('Valor Resumen: ' + objetoCab.VALOR_RESUMEN) * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('Valor Resumen: ' + objetoCab.VALOR_RESUMEN, textWidth, linea2);
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('Autorizado Mediante resolución') * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('Autorizado Mediante resolución', textWidth, linea2);
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('Nro. 0180050001135/SUNAT') * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('Nro. 0180050001135/SUNAT', textWidth, linea2);
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('Representación Impresa de la Guía de Remisión Electrónica') *
						doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('Representación Impresa de la Guía de Remisión Electrónica', textWidth, linea2);
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('Este documento puede ser validado') * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('Este documento puede ser validado', textWidth, linea2);
					linea2 += 4;
					if (linea2 >= pageHeight) {
						doc.addPage();
						linea2 = 10;
					}
					textWidth = (doc.internal.pageSize.width - (doc.getStringUnitWidth('en www.redondos.com.pe') * doc.internal.getFontSize() /
						doc.internal.scaleFactor)) / 2;
					doc.text('en www.redondos.com.pe', textWidth, linea2);

					// doc.save(objetoCab.SERIE_CORRELATIVO + ".pdf");
					var blobPDF = new Blob([doc.output('blob')], {
						type: 'application/pdf'
					});
					var blobUrl = URL.createObjectURL(blobPDF);
					$("#pdf_preview").attr('src', blobUrl);

					var reader = new FileReader();
					reader.readAsDataURL(blobPDF);
					reader.onloadend = function () {
						var base64data = reader.result;
						console.log(base64data);

						var vector2 = [];
						var llave = {};
						llave.pdf_base64 = base64data;
						vector2.push(llave);
						console.log(llave);
						var ITAB = JSON.stringify(vector2);
						console.log(ITAB);
						if (id2 !== "PESFICI2") {
							var textoPDF = "/DEV/sap/bc/zsd_sist_desp/PDF_BASE64/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" +
								objetoEvt.ID + "/" + objetoEvt.ID_UBI + "/" +
								id2 + "/" + null + "/" + null;
						} else {
							var variable01 = "PESFICI";
							var variable02 = "''";
							var textoPDF = "/DEV/sap/bc/zsd_sist_desp/PDF_BASE64/" + this.idSeccionSAP + "/" + this.idEscenarioSAP + "/" +
								objetoEvt.ID + "/" + variable02 + "/" +
								variable01 + "/" + null + "/" + null;
						}
						console.log(textoPDF);
						$.ajax(textoPDF, {
							type: 'GET',
							async: false,
							beforeSend: function (xhr) {
								xhr.setRequestHeader("X-CSRF-Token", "Fetch");
							},
							complete: function (xhr) {
								var token = xhr.getResponseHeader("X-CSRF-Token");
								$.ajax(textoPDF, {
									type: 'POST',
									data: ITAB,
									beforeSend: function (xhr) {
										xhr.setRequestHeader('X-CSRF-Token', token);
									},
									success: function (response) {
										try {
											console.log("SUCESS BASE64")
											var llave = {};
											var realizar = false;
											for (var r = 0; r < response.ITAB.length; r++) {
												llave = {};
												if (response.ITAB[r].MSGTYP === "S") {
													llave.type = "Success";
													llave.title = "Mensaje de éxito";
													realizar = true;

												} else if (response.ITAB[r].MSGTYP === "W") {
													llave.type = "Warning";
													llave.title = "Mensaje de alerta";
												} else {
													llave.type = "Error";
													llave.title = "Mensaje de error";
												}
												llave.id = response.ITAB[r].ID;
												llave.subtitle = response.ITAB[r].MSG;
												vector.push(llave);
											}
											model.setProperty("/ERRORES2", vector);
											this.handleMessageViewPress(textoMensaje);
											this.getView().setBusy(false);
										} catch (err) {
											this.getView().setBusy(false);
											var llave = {};
											llave.type = "Error";
											llave.title = "Mensaje de error";
											llave.id = "00";
											llave.subtitle = "No se pudo enviar PDF encriptado.";
											vector.push(llave);
											model.setProperty("/ERRORES2", vector);
											this.handleMessageViewPress(textoMensaje);
										}
										console.log(response);
									}.bind(this),
									error: function (response) {
										this.getView().setBusy(false);
										console.log("ERROR BASE64")
										console.log(response);
										var llave = {};
										llave.type = "Error";
										llave.title = "Mensaje de error";
										llave.id = "00";
										llave.subtitle = "No se pudo enviar PDF encriptado.";
										vector.push(llave);
										model.setProperty("/ERRORES2", vector);
										this.handleMessageViewPress(textoMensaje);
										// this.generarMensajeError2(response);
										// oDialogInsOrdenIngreso.setBusy(false);
									}.bind(this)
								});
							}.bind(this),
							success: function (response) {
								console.log(response);
							},
							error: function (response) {
								this.getView().setBusy(false);
								console.log(response);
								var llave = {};
								llave.type = "Error";
								llave.title = "Mensaje de error";
								llave.id = "00";
								llave.subtitle = "No se pudo enviar PDF encriptado.";
								vector.push(llave);
								model.setProperty("/ERRORES2", vector);
								this.handleMessageViewPress(textoMensaje);
							}.bind(this)
						});
						// if (mensajeCod !== "No se pudo generar el ticket para el registro actual") {

						// } else {
						// 	oDialogInsOrdenIngreso.setBusy(false);
						// 	oDialogInsOrdenIngreso.close();

						// }

						// dialog.setBusy(false);
						// return base64data;
					}.bind(this)

				} catch (err) {
					this.getView().setBusy(false);
					console.log(err);
					// sap.m.MessageToast.show("No se pudo generar el ticket para el registro actual.");
					var llave = {};
					llave.type = "Error";
					llave.title = "Mensaje de error";
					llave.id = "00";
					llave.subtitle = "No se pudo enviar PDF encriptado.";
					vector.push(llave);
					model.setProperty("/ERRORES2", vector);
					this.handleMessageViewPress(textoMensaje);
					// dialog.setBusy(false);
					// return "No se pudo generar el ticket para el registro actual.";
				}

			}
		});
	});
