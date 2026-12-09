window.ACU_R106_DEMOGRAFIA_DATA = {
  "sources": {
    "r106-ibge-censo-2022-sidra-9514": {
      "institution": "IBGE",
      "title": "Censo Demográfico 2022 · População residente por idade e sexo · SIDRA 9514",
      "official_url": "https://sidra.ibge.gov.br/tabela/9514",
      "government_level": "federal",
      "source_role": "CANONICAL",
      "reference_period": "2022",
      "source_geography": "MUNICIPALITY",
      "original_variables": [
        "93 · População residente"
      ],
      "methodology": "Contagens publicadas por faixa etária. Os totais de 0 a 19 e de 15 a 29 anos somam as respectivas faixas quinquenais do mesmo município.",
      "methodological_limitations": "Resultados no limite municipal do Censo 2022, com ambos os sexos e todos os tipos de declaração de idade.",
      "publication_privacy_rule": "Tabulação pública agregada do IBGE."
    },
    "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis": {
      "institution": "IBGE · elaboração Agenda Cidade UNICEF",
      "title": "Censo Demográfico 2022 · Faixas etárias por setor agregadas às Unidades de Planejamento do INCID",
      "official_url": "https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios/Agregados_por_Setor_csv/Agregados_por_setores_demografia_BR.zip",
      "government_level": "federal",
      "source_role": "CANONICAL",
      "reference_period": "2022",
      "source_geography": "INCID_PLANNING_UNIT",
      "original_variables": [
        "V01033 · Pessoas de 10 a 14 anos",
        "V01034 · Pessoas de 15 a 19 anos",
        "v0001 · População residente do setor"
      ],
      "methodology": "Soma dos setores censitários inteiros da UP. A união das geometrias de setores do IBGE reproduz exatamente os 30 polígonos usados pelo painel. Setor sem linha na tabela de demografia contribui com zero quando v0001 é explicitamente zero no agregado básico.",
      "methodological_limitations": "Somas disponíveis quando todos os setores da UP têm componente numérico publicado ou população residente igual a zero no agregado básico. Células X mantêm a supressão do IBGE. As somas por faixa estão identificadas pela fonte setorial e a série agrupada de 10 a 19 anos mantém a fonte INCID.",
      "publication_privacy_rule": "Contagens agregadas de tabelas públicas do IBGE com supressões preservadas.",
      "sha256": "f8486233ce2f6559de76299390577c58d05f35cad07c46098e6e565949c8b269",
      "audit_reference": "auditoria_sao_luis_reconciliacao_recortes.json",
      "official_supporting_urls": [
        "https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios/Agregados_por_Setor_csv/Agregados_por_setores_basico_BR_20260520.zip",
        "https://geoftp.ibge.gov.br/organizacao_do_territorio/malhas_territoriais/malhas_de_setores_censitarios__divisoes_intramunicipais/censo_2022/setores/gpkg/UF/MA/MA_setores_CD2022.gpkg",
        "https://www.saoluis.ma.gov.br/sao-luis-em-dados---2010-e-2022/"
      ]
    }
  },
  "observations": {
    "belem": [
      {
        "geoId": "BELEM_CITY_CONTEXT",
        "level": "MUNICIPALITY",
        "sourceGeoId": "1501402",
        "sourceId": "r106-ibge-censo-2022-sidra-9514",
        "counts": {
          "demo_population_total_n": 1303403,
          "demo_age_0_19_n": 328701,
          "demo_age_0_4_n": 70625,
          "demo_age_5_9_n": 80003,
          "demo_age_10_14_n": 84509,
          "demo_age_15_19_n": 93564,
          "demo_age_15_29_n": 297715
        }
      }
    ],
    "sao_luis": [
      {
        "geoId": "INCID_UP::Angelim",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Angelim",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 1986
        }
      },
      {
        "geoId": "INCID_UP::Anjo da Guarda",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Anjo da Guarda",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 2533,
          "demo_age_15_19_n": 2801
        }
      },
      {
        "geoId": "INCID_UP::Bairro de Fátima",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Bairro de Fátima",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 1605,
          "demo_age_15_19_n": 1851
        }
      },
      {
        "geoId": "INCID_UP::Centro",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Centro",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 1597,
          "demo_age_15_19_n": 1741
        }
      },
      {
        "geoId": "INCID_UP::Cidade Operária",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Cidade Operária",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 3131,
          "demo_age_15_19_n": 3550
        }
      },
      {
        "geoId": "INCID_UP::Cohab",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Cohab",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 1659
        }
      },
      {
        "geoId": "INCID_UP::Cohatrac",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Cohatrac",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 1076,
          "demo_age_15_19_n": 1260
        }
      },
      {
        "geoId": "INCID_UP::Coroadinho",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Coroadinho",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_15_19_n": 4171
        }
      },
      {
        "geoId": "INCID_UP::Forquilha",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Forquilha",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 1589,
          "demo_age_15_19_n": 2041
        }
      },
      {
        "geoId": "INCID_UP::Mauro Fecury",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Mauro Fecury",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 2343,
          "demo_age_15_19_n": 2443
        }
      },
      {
        "geoId": "INCID_UP::Monte Castelo",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Monte Castelo",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 1760,
          "demo_age_15_19_n": 1833
        }
      },
      {
        "geoId": "INCID_UP::Sacavém",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Sacavém",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 985,
          "demo_age_15_19_n": 1164
        }
      },
      {
        "geoId": "INCID_UP::Santo Antônio",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Santo Antônio",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 1160,
          "demo_age_15_19_n": 1363
        }
      },
      {
        "geoId": "INCID_UP::São Francisco",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::São Francisco",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 2787
        }
      },
      {
        "geoId": "INCID_UP::São Raimundo",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::São Raimundo",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 3040,
          "demo_age_15_19_n": 3270
        }
      },
      {
        "geoId": "INCID_UP::Turu",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Turu",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_15_19_n": 3306
        }
      },
      {
        "geoId": "INCID_UP::Vila Embratel",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Vila Embratel",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_15_19_n": 3892
        }
      },
      {
        "geoId": "INCID_UP::Vila Janaína",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Vila Janaína",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 2796,
          "demo_age_15_19_n": 2745
        }
      },
      {
        "geoId": "INCID_UP::Vila Palmeira",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Vila Palmeira",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 1397,
          "demo_age_15_19_n": 1623
        }
      },
      {
        "geoId": "INCID_UP::Vinhais",
        "level": "INCID_PLANNING_UNIT",
        "sourceGeoId": "INCID_UP::Vinhais",
        "sourceId": "r106-ibge-censo-2022-faixas-etarias-ups-sao-luis",
        "counts": {
          "demo_age_10_14_n": 1800
        }
      }
    ]
  }
};
