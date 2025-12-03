/**
 * eslint-disable @sap/ui5-jsdocs/no-jsdoc
 */

sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "ns/aplicationq/model/models"
],
    function (UIComponent, Device, models) {
        "use strict";

        return UIComponent.extend("ns.aplicationq.Component", {
            metadata: {
                manifest: "json"
            },

            /**
             * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
             * @public
             * @override
             */
            init: function () {
                // call the base component's init function
                UIComponent.prototype.init.apply(this, arguments);
                var oData = {
                    "listaDocRelacionado": [ /* MM-20250717-0053-MEJORA */
                        {
                            "DES": "91 - Manifiesto de Carga (MC)",
                            "COD": "91"
                        }, {
                            "DES": "DAM (Declaración Aduanera de Mercancías)",
                            "COD": "50"
                        }, {
                            "DES": "DS (Declaración Simplificada)",
                            "COD": "52"
                        }],
                    "listaTipLocacion": [ /* MM-20250717-0053-MEJORA */
                        {
                            "DES": "Puerto",
                            "COD": "1"
                        }, {
                            "DES": "Aeropuerto",
                            "COD": "2"
                        }],
                    "listaCodPuerto": [ /* MM-20250717-0053-MEJORA */
                        { "DES": "", "COD": "0" },
                        { "DES": "CHIMBOTE", "COD": "CHM" },
                        { "DES": "CHANCAY", "COD": "CHY" },
                        { "DES": "CALLAO", "COD": "CLL" },
                        { "DES": "CONCHÁN", "COD": "CON" },
                        { "DES": "ETEN", "COD": "EEN" },
                        { "DES": "HUACHO", "COD": "HCO" },
                        { "DES": "HUARMEY", "COD": "HUY" },
                        { "DES": "ILO", "COD": "ILQ" },
                        { "DES": "IQUITOS", "COD": "IQT" },
                        { "DES": "MATARANI", "COD": "MRI" },
                        { "DES": "PAITA", "COD": "PAI" },
                        { "DES": "PUCALLPA", "COD": "PCL" },
                        { "DES": "PISCO", "COD": "PIO" },
                        { "DES": "BAYÓVAR", "COD": "PUB" },
                        { "DES": "PUNO", "COD": "PUN" },
                        { "DES": "SAN NICOLAS", "COD": "SNX" },
                        { "DES": "SUPE", "COD": "SUP" },
                        { "DES": "SALAVERRY", "COD": "SVY" },
                        { "DES": "TALARA", "COD": "TYL" },
                        { "DES": "YURIMAGUAS", "COD": "YMS" },
                        { "DES": "ZORRITOS", "COD": "ZOR" },
                    ],
                    "listaCodAeropuerto": [ /* MM-20250717-0053-MEJORA */
                        { "DES": "", "COD": "0" },
                        { "DES": "ANDAHUAYLAS", "COD": "ANS" },
                        { "DES": "RODRÍGUEZ BALLÓN", "COD": "AQP" },
                        { "DES": "COMANDANTE FAP GERMÁN ARIAS GRACIANI", "COD": "ATA" },
                        { "DES": "CORONEL FAP ALFREDO MENDÍVIL DUARTE", "COD": "AYP" },
                        { "DES": "CHACHAPOYAS", "COD": "CHH" },
                        { "DES": "TNTE. FAP JAIME DE MONTRUIL M.", "COD": "CHM" },
                        { "DES": "CAPITÁN FAP JOSÉ QUIÑONES G.", "COD": "CIX" },
                        { "DES": "MAYOR GRAL. FAP ARMANDO REVOREDO IGLESIAS", "COD": "CJA" },
                        { "DES": "ALEJANDRO VELAZCO ASTETE", "COD": "CUZ" },
                        { "DES": "ALFÉREZ FAP DAVID FIGUEROA FERNANDINI", "COD": "HUU" },
                        { "DES": "ILO", "COD": "ILO" },
                        { "DES": "CORONEL FAP FRANCISCO SECADA VIGNETTA", "COD": "IQT" },
                        { "DES": "JAÉN - SHUMBA", "COD": "JAE" },
                        { "DES": "FRANCISCO CARLÉ", "COD": "JAU" },
                        { "DES": "JUANJUÍ", "COD": "JJI" },
                        { "DES": "MANCO CÁPAC", "COD": "JUL" },
                        { "DES": "INTERNACIONAL JORGE CHÁVEZ", "COD": "LIM" },
                        { "DES": "MOYOBAMBA", "COD": "MBP" },
                        { "DES": "CAPITÁN FAP DAVID ABENSUR RENGIFO", "COD": "PCL" },
                        { "DES": "PADRE ALDAMIZ", "COD": "PEM" },
                        { "DES": "CAPITÁN FAP RENÁN ELÍAS OLIVERA", "COD": "PIO" },
                        { "DES": "CAPITÁN FAP CARLOS CONCHA IBERICO", "COD": "PIU" },
                        { "DES": "JUAN SIMONS VELA - RIOJA", "COD": "RIJ" },
                        { "DES": "CORONEL FAP CARLOS CIRIANI SANTA ROSA", "COD": "TCQ" },
                        { "DES": "CADETE FAP GUILLERMO DEL CASTILLO PAREDES", "COD": "TPP" },
                        { "DES": "CAPITÁN FAP MONTES ARIAS", "COD": "TYL" },
                    ],
                    "ERRORES2": [],
                    "editarPesada": [],
                    "PESOPROMJABA": [],
                    "ordenIngresoDestino": [],
                    "ordenIngresoOrigen": [],
                    "listaProveedorCap": [],
                    "tilesValidacionVisible": [{
                        "componenteID": "idMenuPollo01",
                        "seccion": "1",
                        "escenario": "1"
                    }, {
                        "componenteID": "idMenuPollo02",
                        "seccion": "1",
                        "escenario": "1"
                    }, {
                        "componenteID": "idMenuPollo11",
                        "seccion": "1",
                        "escenario": "1"
                    }, {
                        "componenteID": "idMenuPollo03",
                        "seccion": "1",
                        "escenario": "1"
                    }, {
                        "componenteID": "idMenuPollo04",
                        "seccion": "1",
                        "escenario": "1"
                    }, {
                        "componenteID": "idMenuPollo05",
                        "seccion": "1",
                        "escenario": "1"
                    }, {
                        "componenteID": "idMenuPollo06",
                        "seccion": "1",
                        "escenario": "1"
                    }, {
                        "componenteID": "idMenuPollo08",
                        "seccion": "1",
                        "escenario": "1"
                    }, {
                        "componenteID": "idMenuPollo09",
                        "seccion": "1",
                        "escenario": "1"
                    }, {
                        "componenteID": "idMenuPollo10",
                        "seccion": "1",
                        "escenario": "1"
                    }, {
                        "componenteID": "idInVentaGranja01",
                        "seccion": "1",
                        "escenario": "2"
                    }, {
                        "componenteID": "idInVentaAcopio01",
                        "seccion": "1",
                        "escenario": "3"
                    }, {
                        "componenteID": "idInTraslado01",
                        "seccion": "1",
                        "escenario": "4"
                    }, {
                        "componenteID": "idInTraslado02",
                        "seccion": "1",
                        "escenario": "4"
                    }, {
                        "componenteID": "idInVentaGranja02",
                        "seccion": "1",
                        "escenario": "2"
                    }, {
                        "componenteID": "idInVentaAcopio02",
                        "seccion": "1",
                        "escenario": "3"
                    }, {
                        "componenteID": "idInVentaGranja03",
                        "seccion": "1",
                        "escenario": "2"
                    }, {
                        "componenteID": "idInVentaAcopio03",
                        "seccion": "1",
                        "escenario": "3"
                    }, {
                        "componenteID": "idInTraslado03",
                        "seccion": "1",
                        "escenario": "4"
                    }, {
                        "componenteID": "idInVentaGranja04",
                        "seccion": "1",
                        "escenario": "2"
                    }, {
                        "componenteID": "idInVentaAcopio04",
                        "seccion": "1",
                        "escenario": "3"
                    }, {
                        "componenteID": "idInTraslado04",
                        "seccion": "1",
                        "escenario": "4"
                    }, {
                        "componenteID": "idInVentaGranja05",
                        "seccion": "1",
                        "escenario": "2"
                    }, {
                        "componenteID": "idInVentaAcopio05",
                        "seccion": "1",
                        "escenario": "3"
                    }, {
                        "componenteID": "idInTraslado05",
                        "seccion": "1",
                        "escenario": "4"
                    }, {
                        "componenteID": "idInVentaGranja06",
                        "seccion": "1",
                        "escenario": "2"
                    }, {
                        "componenteID": "idInVentaAcopio06",
                        "seccion": "1",
                        "escenario": "3"
                    }, {
                        "componenteID": "idInTraslado06",
                        "seccion": "1",
                        "escenario": "4"
                    }, {
                        "componenteID": "idInVentaGranja07",
                        "seccion": "1",
                        "escenario": "2"
                    }, {
                        "componenteID": "idInVentaAcopio07",
                        "seccion": "1",
                        "escenario": "3"
                    }, {
                        "componenteID": "idInTraslado07",
                        "seccion": "1",
                        "escenario": "4"
                    }, {
                        "componenteID": "idInVentaGranja08",
                        "seccion": "1",
                        "escenario": "2"
                    }, {
                        "componenteID": "idInVentaAcopio08",
                        "seccion": "1",
                        "escenario": "3"
                    }, {
                        "componenteID": "idInTraslado08",
                        "seccion": "1",
                        "escenario": "4"
                    }, {
                        "componenteID": "idInVentaGranja09",
                        "seccion": "1",
                        "escenario": "2"
                    }, {
                        "componenteID": "idInVentaAcopio09",
                        "seccion": "1",
                        "escenario": "3"
                    }, {
                        "componenteID": "idInTraslado09",
                        "seccion": "1",
                        "escenario": "4"
                    }, {
                        "componenteID": "idInVentaGranja10",
                        "seccion": "1",
                        "escenario": "2"
                    }, {
                        "componenteID": "idInVentaAcopio10",
                        "seccion": "1",
                        "escenario": "3"
                    }, {
                        "componenteID": "idInTraslado10",
                        "seccion": "1",
                        "escenario": "4"
                    }],
                    "orgJabasGranja": [],
                    "listTablaJabas": [],
                    "escenarioPesada": "INICIO",
                    "listaSexo": [
                        {
                            "des": "MACHO",
                            "cod": "M"
                        }, {
                            "des": "HEMBRA",
                            "cod": "H"
                        }, {
                            "des": "BRASA",
                            "cod": "B"
                        }],
                    "idEscenarioSAP": "1",
                    "idSeccionSAP": "2",
                    "orgAtrapadoGranja": [],
                    "listaDestino": [],
                    "listaLoteMtche": [],
                    "listaGranja": [],
                    "listaProductoAtrapado": [],
                    "listaGalpon": [],
                    "mensajeConfirmación": false,
                    "mensajeConfirmaciónEditar": false,
                    "date": new Date(),
                    "date2": new Date(),
                    "date3": new Date(),
                    "date4": new Date(),
                    "estadoOrdenPrev": [],
                    "estadoOrden": [{
                        "estado": "EN PROCESO"
                    }],
                    "estadoPesado": [{
                        "estado": "ACTIVO"
                    }],
                    "estadoLavado": [{
                        "estado": "ACTIVO"
                    }], "estadoAtrapado": [{
                        "estado": "ACTIVO"
                    }],
                    "ordeIngSeleccionado": [],
                    "listTablaBusOrdenes": [],
                    "estadoOrdenes": [],
                    "listTablaOrdenes": [],
                    "listTablaAtrapadoAgregado": [],
                    "listaUbicacionPrev": [],
                    "listaGalponAtrapado": [],
                    "listaClientePrev": [],
                    "listTablaPesadaInicial": [],
                    "listTablaAtrapado": [{
                        "clistTablaAtrapadoCliente": "AGROLUC S.A.C",
                        "clistTablaAtrapadoUbicacion": "ALBERTO",
                        "clistTablaAtrapadoHoraIngreso": "12:22 - 24/09/2018",
                        "clistTablaAtrapadoHoraSalida": "12:22 - 24/09/2018",

                        "clistTablaAtrapadoPosicion": "1",
                        "clistTablaAtrapadoEstado": "ACTIVO",
                        "clistTablaAtrapadoCerrado": false,
                        "clistTablaAtrapadoNumeroDoc": "123-456789",
                        "clistTablaAtrapadoDestino": "PLATINO",
                        "clistTablaAtrapadoCreadoPor": "Administrador",
                        "clistTablaAtrapadoCreadoHora": "10:07",
                        "clistTablaAtrapadoCreadoFecha": "20190911",
                        "clistTablaAtrapadoModificadoPor": "",
                        "clistTablaAtrapadoModificadoHora": "",
                        "clistTablaAtrapadoModificadoFecha": "",

                        "clistTablaOrdenesTransportista": "",
                        "clistTablaOrdenesVehiculo": "",
                        "clistTablaOrdenesCarreta": ""
                    },
                    {
                        "clistTablaAtrapadoCliente": "AGROLUC S.A.C",
                        "clistTablaAtrapadoUbicacion": "ALBUFERA B",
                        "clistTablaAtrapadoHoraIngreso": "12:26 - 24/09/2018",
                        "clistTablaAtrapadoHoraSalida": "12:26 - 24/09/2018",

                        "clistTablaAtrapadoPosicion": "2",
                        "clistTablaAtrapadoEstado": "ACTIVO",
                        "clistTablaAtrapadoCerrado": false,
                        "clistTablaAtrapadoNumeroDoc": "123-456789",
                        "clistTablaAtrapadoDestino": "PLATINO",
                        "clistTablaAtrapadoCreadoPor": "Administrador",
                        "clistTablaAtrapadoCreadoHora": "10:07",
                        "clistTablaAtrapadoCreadoFecha": "20190911",
                        "clistTablaAtrapadoModificadoPor": "",
                        "clistTablaAtrapadoModificadoHora": "",
                        "clistTablaAtrapadoModificadoFecha": "",

                        "clistTablaOrdenesTransportista": "",
                        "clistTablaOrdenesVehiculo": "",
                        "clistTablaOrdenesCarreta": ""
                    }],
                    "listTablaAtrapadoDetalle": [{
                        "idAtrapadoPos": "1",
                        "desGalpon": "GALPON ALBERTO M1",
                        "galpon": "1",
                        "desProducto": "POLLOS CARNE 1ERA",
                        "producto": "1",
                        "proInicio": "12:26 - 24/09/2018",
                        "proFinal": "18:09 - 29/09/2018",
                        "cantJabaM": "5",
                        "cantJabaH": "7",
                        "pollJabaM": "8",
                        "pollJabaH": "9",
                        "pesoPromM": "45.57",
                        "pesoPromH": "91.21"
                    }],
                    "listTablaLavado": [{
                        "clistTablaLavadoCliente": "MAEN S.A.C.",
                        "clistTablaLavadoInicialUbicacion": "CHILCA",
                        "clistTablaLavadoHoraIngreso": "23:15 - 11/01/2018",
                        "clistTablaLavadoHoraSalida": "15:30 - 11/01/2018",
                        "clistTablaLavadoProcesoInicio": "23:00 - 11/01/2018",
                        "clistTablaLavadoProcesoFinal": "14:30 - 11/01/2018",

                        "clistTablaLavadoPosicion": "1",
                        "clistTablaLavadoCreadoPor": "Administrador",
                        "clistTablaLavadoCreadoHora": "10:07",
                        "clistTablaLavadoCreadoFecha": "20190911",
                        "clistTablaLavadoModificadoPor": "",
                        "clistTablaLavadoModificadoHora": "",
                        "clistTablaLavadoModificadoFecha": "",
                        "clistTablaLavadoInicialEstado": "ACTIVO",

                        "clistTablaLavadoTransportista": "",
                        "clistTablaLavadoVehiculo": "",
                        "clistTablaLavadoCarreta": ""

                    }],
                    "listaUbicacion": [],
                    "listaDestinoPrev": [],
                    "listaCliente": [],
                    "listaVehiculoPrev": [],
                    "Vehiculos": [{
                        "VEHICULO": "TODOS"
                    }],
                    "listaCarretaPrev": [],
                    "listaCarreta": [{
                        "carreta": "A2Y-991"
                    }, {
                        "carreta": "ASB-849"
                    }, {
                        "carreta": "P9O-483"
                    }, {
                        "carreta": "K3L-613"
                    }],
                    "listaTransportistaPrev": [],
                    "Transportista": [{
                        "TRANSPORTISTA": "TODOS"
                    }],
                    "listaConductoresPrev": [],
                    "Conductores": [{
                        "CONDUCTOR": "TODOS"
                    }]
                };
                var oModel = new sap.ui.model.json.JSONModel(oData);
                oModel.setSizeLimit(3500);
                this.setModel(oModel);
                // enable routing
                this.getRouter().initialize();

                // set the device model
                this.setModel(models.createDeviceModel(), "device");
            }
        });
    }
);