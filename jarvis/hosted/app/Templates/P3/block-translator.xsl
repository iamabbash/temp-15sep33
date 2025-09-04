<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0" xpath-default-namespace="https://developers.google.com/blockly/xml">
  <xsl:template match="/xml">
    <xml>

      <xsl:apply-templates select="block[@type='p3_main']"/>

      <xsl:choose>
        <xsl:when test="block[@type='p3_strike']/statement">
          <xsl:apply-templates select="block[@type='p3_strike']"/>
        </xsl:when>
        <xsl:otherwise>
          <block type="sub-def">
            <mutation num_arguments="0"/>
            <field name="name">p3_strike</field>
            <statement name="body">
              <block type="LED_MATRIX:SET_MATRIX">
                <value name="0">
                  <block type="get">
                    <field name="name">display</field>
                  </block>
                </value>
                <value name="1">
                  <block type="binary">
                    <field name="value">10000001</field>
                  </block>
                </value>
                <value name="2">
                  <block type="binary">
                    <field name="value">01000010</field>
                  </block>
                </value>
                <value name="3">
                  <block type="binary">
                    <field name="value">00100100</field>
                  </block>
                </value>
                <value name="4">
                  <block type="binary">
                    <field name="value">00011000</field>
                  </block>
                </value>
                <value name="5">
                  <block type="binary">
                    <field name="value">00011000</field>
                  </block>
                </value>
                <value name="6">
                  <block type="binary">
                    <field name="value">00100100</field>
                  </block>
                </value>
                <value name="7">
                  <block type="binary">
                    <field name="value">01000010</field>
                  </block>
                </value>
                <value name="8">
                  <block type="binary">
                    <field name="value">10000001</field>
                  </block>
                </value>
                <next>
                  <block type="BUILTIN:DELAY">
                    <value name="0">
                      <block type="get">
                        <field name="name">speed</field>
                      </block>
                    </value>
                  </block>
                </next>
              </block>
            </statement>
          </block>
        </xsl:otherwise>
      </xsl:choose>

      <xsl:choose>
        <xsl:when test="block[@type='p3_spare']/statement">
          <xsl:apply-templates select="block[@type='p3_spare']"/>
        </xsl:when>
        <xsl:otherwise>
          <block type="sub-def">
            <mutation num_arguments="0"/>
            <field name="name">p3_spare</field>
            <statement name="body">
              <block type="LED_MATRIX:SET_MATRIX">
                <value name="0">
                  <block type="get">
                    <field name="name">display</field>
                  </block>
                </value>
                <value name="1">
                  <block type="binary">
                    <field name="value">00000001</field>
                  </block>
                </value>
                <value name="2">
                  <block type="binary">
                    <field name="value">00000010</field>
                  </block>
                </value>
                <value name="3">
                  <block type="binary">
                    <field name="value">00000100</field>
                  </block>
                </value>
                <value name="4">
                  <block type="binary">
                    <field name="value">00001000</field>
                  </block>
                </value>
                <value name="5">
                  <block type="binary">
                    <field name="value">00010000</field>
                  </block>
                </value>
                <value name="6">
                  <block type="binary">
                    <field name="value">00100000</field>
                  </block>
                </value>
                <value name="7">
                  <block type="binary">
                    <field name="value">01000000</field>
                  </block>
                </value>
                <value name="8">
                  <block type="binary">
                    <field name="value">10000000</field>
                  </block>
                </value>
                <next>
                  <block type="BUILTIN:DELAY">
                    <value name="0">
                      <block type="get">
                        <field name="name">speed</field>
                      </block>
                    </value>
                  </block>
                </next>
              </block>
            </statement>
          </block>
        </xsl:otherwise>
      </xsl:choose>

      <xsl:choose>
        <xsl:when test="block[@type='p3_partial']/statement">
          <xsl:apply-templates select="block[@type='p3_partial']"/>
        </xsl:when>
        <xsl:otherwise>
          <block type="sub-def">
            <mutation num_arguments="0"/>
            <field name="name">p3_partial</field>
            <statement name="body">
              <block type="LED_MATRIX:SET_MATRIX">
                <value name="0">
                  <block type="get">
                    <field name="name">display</field>
                  </block>
                </value>
                <value name="1">
                  <block type="binary">
                    <field name="value">00000000</field>
                  </block>
                </value>
                <value name="2">
                  <block type="binary">
                    <field name="value">01100110</field>
                  </block>
                </value>
                <value name="3">
                  <block type="binary">
                    <field name="value">01100110</field>
                  </block>
                </value>
                <value name="4">
                  <block type="binary">
                    <field name="value">00000000</field>
                  </block>
                </value>
                <value name="5">
                  <block type="binary">
                    <field name="value">00000000</field>
                  </block>
                </value>
                <value name="6">
                  <block type="binary">
                    <field name="value">01000010</field>
                  </block>
                </value>
                <value name="7">
                  <block type="binary">
                    <field name="value">00111100</field>
                  </block>
                </value>
                <value name="8">
                  <block type="binary">
                    <field name="value">00000000</field>
                  </block>
                </value>
                <next>
                  <block type="BUILTIN:DELAY">
                    <value name="0">
                      <block type="get">
                        <field name="name">speed</field>
                      </block>
                    </value>
                  </block>
                </next>
              </block>
            </statement>
          </block>
        </xsl:otherwise>
      </xsl:choose>

      <block type="global-variable">
        <field name="name">ball_num</field>
      </block>
      <block type="global-variable">
        <field name="name">debug</field>
      </block>
      <block type="global-variable">
        <field name="name">score</field>
      </block>
      <block type="global-variable">
        <field name="name">lights</field>
      </block>
      <block type="global-variable">
        <field name="name">threshold</field>
      </block>
      <block type="global-variable">
        <field name="name">speed</field>
      </block>
      <!-- setup -->
      <block type="sub-def" collapsed="true">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
        </mutation>
        <field name="name">setup</field>
        <statement name="body">
          <block type="TONES:STOP_TONE">
            <value name="0">
              <block type="digital-pin">
                <field name="value">25</field>
              </block>
            </value>
            <next>
              <block type="set">
                <field name="name">lights</field>
                <value name="value">
                  <block type="RGBLED:NEW_LIGHT_STRAND">
                    <value name="0">
                      <block type="digital-pin">
                        <field name="value">13</field>
                      </block>
                    </value>
                    <value name="1">
                      <block type="integer">
                        <field name="value">1</field>
                      </block>
                    </value>
                  </block>
                </value>
                <next>
                  <block type="set">
                    <field name="name">display</field>
                    <value name="value">
                      <block type="LED_MATRIX:NEW_8X8_MATRIX">
                        <value name="0">
                          <block type="digital-pin">
                            <field name="value">5</field>
                          </block>
                        </value>
                        <value name="1">
                          <block type="integer">
                            <field name="value">2</field>
                          </block>
                        </value>
                      </block>
                    </value>
                    <next>
                      <block type="set">
                        <field name="name">ball_num</field>
                        <value name="value">
                          <block type="integer">
                            <field name="value">1</field>
                          </block>
                        </value>
                        <next>
                          <block type="set">
                            <field name="name">debug</field>
                            <value name="value">
                              <block type="bool">
                                <field name="value">0</field>
                              </block>
                            </value>
                            <next>
                              <block type="set">
                                <field name="name">speed</field>
                                <value name="value">
                                  <block type="integer">
                                    <field name="value">1000</field>
                                  </block>
                                </value>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
      </block>
      <!-- loop game -->
      <block type="sub-def" collapsed="true">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
        </mutation>
        <field name="name">loop_game</field>
        <statement name="body">
          <block type="sub-call">
            <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
          </mutation>
            <field name="name">calibrate</field>
            <next>
              <block type="while">
                <value name="condition">
                  <block type="bool">
                    <field name="value">1</field>
                  </block>
                </value>
                <statement name="body">
                  <block type="RGBLED:SET_LIGHT_COLOR">
                    <value name="0">
                      <block type="get">
                        <field name="name">lights</field>
                      </block>
                    </value>
                    <value name="1">
                      <block type="integer">
                        <field name="value">0</field>
                      </block>
                    </value>
                    <value name="2">
                      <block type="RGBLED:COLOR">
                        <value name="0">
                          <block type="integer">
                            <field name="value">255</field>
                          </block>
                        </value>
                        <value name="1">
                          <block type="integer">
                            <field name="value">0</field>
                          </block>
                        </value>
                        <value name="2">
                          <block type="integer">
                            <field name="value">0</field>
                          </block>
                        </value>
                      </block>
                    </value>
                    <next>
                      <block type="sub-call">
                        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                      </mutation>
                        <field name="name">wait_for_rack</field>
                        <next>
                          <block type="RGBLED:SET_LIGHT_COLOR">
                            <value name="0">
                              <block type="get">
                                <field name="name">lights</field>
                              </block>
                            </value>
                            <value name="1">
                              <block type="integer">
                                <field name="value">0</field>
                              </block>
                            </value>
                            <value name="2">
                              <block type="RGBLED:COLOR">
                                <value name="0">
                                  <block type="integer">
                                    <field name="value">0</field>
                                  </block>
                                </value>
                                <value name="1">
                                  <block type="integer">
                                    <field name="value">255</field>
                                  </block>
                                </value>
                                <value name="2">
                                  <block type="integer">
                                    <field name="value">0</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <next>
                              <block type="for">
                                <field name="iterator">ball</field>
                                <value name="start">
                                  <block type="integer">
                                    <field name="value">1</field>
                                  </block>
                                </value>
                                <value name="end">
                                  <block type="integer">
                                    <field name="value">3</field>
                                  </block>
                                </value>
                                <statement name="body">
                                  <block type="sub-call">
                                    <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="1">
                                  </mutation>
                                    <field name="name">print_bowl</field>
                                    <value name="0">
                                      <block type="get">
                                        <field name="name">ball</field>
                                      </block>
                                    </value>
                                    <next>
                                      <block type="BUILTIN:DELAY">
                                        <value name="0">
                                          <block type="integer">
                                            <field name="value">1000</field>
                                          </block>
                                        </value>
                                        <next>
                                          <block type="BUILTIN:PRINT_STRING">
                                            <value name="0">
                                              <block type="string">
                                                <field name="value">Waiting for bowl</field>
                                              </block>
                                            </value>
                                            <next>
                                              <block type="RGBLED:SET_LIGHT_COLOR">
                                                <value name="0">
                                                  <block type="get">
                                                    <field name="name">lights</field>
                                                  </block>
                                                </value>
                                                <value name="1">
                                                  <block type="integer">
                                                    <field name="value">0</field>
                                                  </block>
                                                </value>
                                                <value name="2">
                                                  <block type="RGBLED:COLOR">
                                                    <value name="0">
                                                      <block type="integer">
                                                        <field name="value">255</field>
                                                      </block>
                                                    </value>
                                                    <value name="1">
                                                      <block type="integer">
                                                        <field name="value">0</field>
                                                      </block>
                                                    </value>
                                                    <value name="2">
                                                      <block type="integer">
                                                        <field name="value">0</field>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </value>
                                                <next>
                                                  <block type="sub-call" inline="true">
                                                    <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="2">
                                                  </mutation>
                                                    <field name="name">wait_for_touch</field>
                                                    <value name="0">
                                                      <block type="integer">
                                                        <field name="value">100</field>
                                                      </block>
                                                    </value>
                                                    <value name="1">
                                                      <block type="bool">
                                                        <field name="value">0</field>
                                                      </block>
                                                    </value>
                                                    <next>
                                                      <block type="RGBLED:SET_LIGHT_COLOR">
                                                        <value name="0">
                                                          <block type="get">
                                                            <field name="name">lights</field>
                                                          </block>
                                                        </value>
                                                        <value name="1">
                                                          <block type="integer">
                                                            <field name="value">0</field>
                                                          </block>
                                                        </value>
                                                        <value name="2">
                                                          <block type="RGBLED:COLOR">
                                                            <value name="0">
                                                            <block type="integer">
                                                            <field name="value">0</field>
                                                            </block>
                                                            </value>
                                                            <value name="1">
                                                            <block type="integer">
                                                            <field name="value">255</field>
                                                            </block>
                                                            </value>
                                                            <value name="2">
                                                            <block type="integer">
                                                            <field name="value">0</field>
                                                            </block>
                                                            </value>
                                                          </block>
                                                        </value>
                                                        <next>
                                                          <block type="sub-call" inline="true">
                                                            <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                                                          </mutation>
                                                            <field name="name">gate_down</field>
                                                            <next>
                                                            <block type="BUILTIN:DELAY">
                                                            <value name="0">
                                                            <block type="integer">
                                                            <field name="value">500</field>
                                                            </block>
                                                            </value>
                                                            <next>
                                                            <block type="sub-call" inline="true">
                                                            <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                                                                  </mutation>
                                                            <field name="name">gate_up</field>
                                                            <next>
                                                            <block type="BUILTIN:DELAY">
                                                            <value name="0">
                                                            <block type="integer">
                                                            <field name="value">500</field>
                                                            </block>
                                                            </value>
                                                            <next>
                                                            <block type="set">
                                                            <field name="name">score</field>
                                                            <value name="value">
                                                            <block type="func-call" inline="true">
                                                            <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                                                                              </mutation>
                                                            <field name="name">pin_count2</field>
                                                            </block>
                                                            </value>
                                                            <next>
                                                            <block type="BUILTIN:PRINT_NUMBER">
                                                            <value name="0">
                                                            <block type="get">
                                                            <field name="name">score</field>
                                                            </block>
                                                            </value>
                                                            <next>
                                                            <block type="if">
                                                            <value name="condition">
                                                            <block type="equality">
                                                            <field name="op">0</field>
                                                            <value name="first">
                                                            <block type="get">
                                                            <field name="name">ball</field>
                                                            </block>
                                                            </value>
                                                            <value name="second">
                                                            <block type="integer">
                                                            <field name="value">1</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </value>
                                                            <statement name="then">
                                                            <block type="if">
                                                            <value name="condition">
                                                            <block type="equality">
                                                            <field name="op">0</field>
                                                            <value name="first">
                                                            <block type="get">
                                                            <field name="name">score</field>
                                                            </block>
                                                            </value>
                                                            <value name="second">
                                                            <block type="integer">
                                                            <field name="value">6</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </value>
                                                            <statement name="then">
                                                            <block type="sub-call">
                                                            <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                                                                                          </mutation>
                                                            <field name="name">p3_strike</field>
                                                            <next>
                                                            <block type="break"/>
                                                            </next>
                                                            </block>
                                                            </statement>
                                                            </block>
                                                            </statement>
                                                            <next>
                                                            <block type="else">
                                                            <statement name="then">
                                                            <block type="RGBLED:SET_LIGHT_COLOR">
                                                            <value name="0">
                                                            <block type="get">
                                                            <field name="name">lights</field>
                                                            </block>
                                                            </value>
                                                            <value name="1">
                                                            <block type="integer">
                                                            <field name="value">0</field>
                                                            </block>
                                                            </value>
                                                            <value name="2">
                                                            <block type="RGBLED:COLOR">
                                                            <value name="0">
                                                            <block type="integer">
                                                            <field name="value">0</field>
                                                            </block>
                                                            </value>
                                                            <value name="1">
                                                            <block type="integer">
                                                            <field name="value">0</field>
                                                            </block>
                                                            </value>
                                                            <value name="2">
                                                            <block type="integer">
                                                            <field name="value">0</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </value>
                                                            <next>
                                                            <block type="if">
                                                            <value name="condition">
                                                            <block type="equality">
                                                            <field name="op">0</field>
                                                            <value name="first">
                                                            <block type="get">
                                                            <field name="name">score</field>
                                                            </block>
                                                            </value>
                                                            <value name="second">
                                                            <block type="integer">
                                                            <field name="value">6</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </value>
                                                            <statement name="then">
                                                            <block type="sub-call">
                                                            <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                                                                                                  </mutation>
                                                            <field name="name">p3_spare</field>
                                                            </block>
                                                            </statement>
                                                            <next>
                                                            <block type="else-if">
                                                            <value name="condition">
                                                            <block type="compare">
                                                            <field name="op">2</field>
                                                            <value name="first">
                                                            <block type="get">
                                                            <field name="name">score</field>
                                                            </block>
                                                            </value>
                                                            <value name="second">
                                                            <block type="integer">
                                                            <field name="value">0</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </value>
                                                            <statement name="then">
                                                            <block type="sub-call">
                                                            <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                                                                                                      </mutation>
                                                            <field name="name">p3_partial</field>
                                                            </block>
                                                            </statement>
                                                            </block>
                                                            </next>
                                                            </block>
                                                            </next>
                                                            </block>
                                                            </statement>
                                                            <next>
                                                            <block type="TONES:STOP_TONE">
                                                            <value name="0">
                                                            <block type="digital-pin">
                                                            <field name="value">25</field>
                                                            </block>
                                                            </value>
                                                            <next>
                                                            <block type="BUILTIN:DELAY">
                                                            <value name="0">
                                                            <block type="integer">
                                                            <field name="value">1500</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </next>
                                                            </block>
                                                            </next>
                                                            </block>
                                                            </next>
                                                            </block>
                                                            </next>
                                                            </block>
                                                            </next>
                                                            </block>
                                                            </next>
                                                            </block>
                                                            </next>
                                                            </block>
                                                            </next>
                                                            </block>
                                                            </next>
                                                          </block>
                                                        </next>
                                                      </block>
                                                    </next>
                                                  </block>
                                                </next>
                                              </block>
                                            </next>
                                          </block>
                                        </next>
                                      </block>
                                    </next>
                                  </block>
                                </statement>
                                <next>
                                  <block type="BUILTIN:PRINT_STRING">
                                    <value name="0">
                                      <block type="string">
                                        <field name="value">Done!</field>
                                      </block>
                                    </value>
                                    <next>
                                      <block type="LED_MATRIX:SET_MATRIX">
                                        <value name="0">
                                          <block type="get">
                                            <field name="name">display</field>
                                          </block>
                                        </value>
                                        <value name="1">
                                          <block type="binary">
                                            <field name="value">00000000</field>
                                          </block>
                                        </value>
                                        <value name="2">
                                          <block type="binary">
                                            <field name="value">00000000</field>
                                          </block>
                                        </value>
                                        <value name="3">
                                          <block type="binary">
                                            <field name="value">00000000</field>
                                          </block>
                                        </value>
                                        <value name="4">
                                          <block type="binary">
                                            <field name="value">00000000</field>
                                          </block>
                                        </value>
                                        <value name="5">
                                          <block type="binary">
                                            <field name="value">00000000</field>
                                          </block>
                                        </value>
                                        <value name="6">
                                          <block type="binary">
                                            <field name="value">00000000</field>
                                          </block>
                                        </value>
                                        <value name="7">
                                          <block type="binary">
                                            <field name="value">00000000</field>
                                          </block>
                                        </value>
                                        <value name="8">
                                          <block type="binary">
                                            <field name="value">00000000</field>
                                          </block>
                                        </value>
                                      </block>
                                    </next>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </statement>
              </block>
            </next>
          </block>
        </statement>
      </block>
      <!-- loop pins -->
      <block type="sub-def" collapsed="true">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
        </mutation>
        <field name="name">loop_pins</field>
        <statement name="body">
          <block type="sub-call">
            <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
          </mutation>
            <field name="name">calibrate</field>
            <next>
              <block type="while">
                <value name="condition">
                  <block type="bool">
                    <field name="value">1</field>
                  </block>
                </value>
                <statement name="body">
                  <block type="sub-call">
                    <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                  </mutation>
                    <field name="name">echo</field>
                  </block>
                </statement>
              </block>
            </next>
          </block>
        </statement>
      </block>
      <!-- wait for touch -->
      <block type="sub-def" collapsed="true">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="2">
        </mutation>
        <field name="name">wait_for_touch</field>
        <field name="arg0">time_to_wait</field>
        <field name="arg1">display_pins</field>
        <statement name="body">
          <block type="BUILTIN:PIN_MODE">
            <field name="0">2</field>
            <value name="1">
              <block type="digital-pin">
                <field name="value">4</field>
              </block>
            </value>
            <next>
              <block type="while">
                <value name="condition">
                  <block type="bool">
                    <field name="value">1</field>
                  </block>
                </value>
                <statement name="body">
                  <block type="if">
                    <value name="condition">
                      <block type="get">
                        <field name="name">display_pins</field>
                      </block>
                    </value>
                    <statement name="then">
                      <block type="sub-call">
                        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                        </mutation>
                        <field name="name">echo</field>
                      </block>
                    </statement>
                    <next>
                      <block type="set">
                        <field name="name">time</field>
                        <value name="value">
                          <block type="arithmetic">
                            <field name="op">0</field>
                            <value name="first">
                              <block type="BUILTIN:TIME"/>
                            </value>
                            <value name="second">
                              <block type="get">
                                <field name="name">time_to_wait</field>
                              </block>
                            </value>
                          </block>
                        </value>
                        <next>
                          <block type="while">
                            <value name="condition">
                              <block type="not">
                                <value name="first">
                                  <block type="BUILTIN:DIGITAL_READ">
                                    <value name="0">
                                      <block type="digital-pin">
                                        <field name="value">4</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <statement name="body">
                              <block type="if">
                                <value name="condition">
                                  <block type="compare">
                                    <field name="op">0</field>
                                    <value name="first">
                                      <block type="BUILTIN:TIME"/>
                                    </value>
                                    <value name="second">
                                      <block type="get">
                                        <field name="name">time</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                                <statement name="then">
                                  <block type="while">
                                    <value name="condition">
                                      <block type="not">
                                        <value name="first">
                                          <block type="BUILTIN:DIGITAL_READ">
                                            <value name="0">
                                              <block type="digital-pin">
                                                <field name="value">4</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <next>
                                      <block type="return-void"/>
                                    </next>
                                  </block>
                                </statement>
                              </block>
                            </statement>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </statement>
              </block>
            </next>
          </block>
        </statement>
      </block>
      <!-- pin count -->
      <block type="func-def" collapsed="true">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
        </mutation>
        <field name="name">pin_count</field>
        <statement name="body">
          <block type="sub-call">
            <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
          </mutation>
            <field name="name">debug_pins</field>
            <next>
              <block type="set">
                <field name="name">total</field>
                <value name="value">
                  <block type="integer">
                    <field name="value">0</field>
                  </block>
                </value>
                <next>
                  <block type="if">
                    <value name="condition">
                      <block type="compare">
                        <field name="op">1</field>
                        <value name="first">
                          <block type="BUILTIN:ANALOG_READ">
                            <value name="0">
                              <block type="digital-pin">
                                <field name="value">36</field>
                              </block>
                            </value>
                          </block>
                        </value>
                        <value name="second">
                          <block type="get">
                            <field name="name">threshold</field>
                          </block>
                        </value>
                      </block>
                    </value>
                    <statement name="then">
                      <block type="set">
                        <field name="name">total</field>
                        <value name="value">
                          <block type="arithmetic">
                            <field name="op">0</field>
                            <value name="first">
                              <block type="get">
                                <field name="name">total</field>
                              </block>
                            </value>
                            <value name="second">
                              <block type="integer">
                                <field name="value">1</field>
                              </block>
                            </value>
                          </block>
                        </value>
                      </block>
                    </statement>
                    <next>
                      <block type="if">
                        <value name="condition">
                          <block type="compare">
                            <field name="op">1</field>
                            <value name="first">
                              <block type="BUILTIN:ANALOG_READ">
                                <value name="0">
                                  <block type="digital-pin">
                                    <field name="value">34</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <value name="second">
                              <block type="get">
                                <field name="name">threshold</field>
                              </block>
                            </value>
                          </block>
                        </value>
                        <statement name="then">
                          <block type="set">
                            <field name="name">total</field>
                            <value name="value">
                              <block type="arithmetic">
                                <field name="op">0</field>
                                <value name="first">
                                  <block type="get">
                                    <field name="name">total</field>
                                  </block>
                                </value>
                                <value name="second">
                                  <block type="integer">
                                    <field name="value">2</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                          </block>
                        </statement>
                        <next>
                          <block type="if">
                            <value name="condition">
                              <block type="compare">
                                <field name="op">1</field>
                                <value name="first">
                                  <block type="BUILTIN:ANALOG_READ">
                                    <value name="0">
                                      <block type="digital-pin">
                                        <field name="value">39</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                                <value name="second">
                                  <block type="get">
                                    <field name="name">threshold</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <statement name="then">
                              <block type="set">
                                <field name="name">total</field>
                                <value name="value">
                                  <block type="arithmetic">
                                    <field name="op">0</field>
                                    <value name="first">
                                      <block type="get">
                                        <field name="name">total</field>
                                      </block>
                                    </value>
                                    <value name="second">
                                      <block type="integer">
                                        <field name="value">4</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                              </block>
                            </statement>
                            <next>
                              <block type="if">
                                <value name="condition">
                                  <block type="compare">
                                    <field name="op">1</field>
                                    <value name="first">
                                      <block type="BUILTIN:ANALOG_READ">
                                        <value name="0">
                                          <block type="digital-pin">
                                            <field name="value">33</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <value name="second">
                                      <block type="get">
                                        <field name="name">threshold</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                                <statement name="then">
                                  <block type="set">
                                    <field name="name">total</field>
                                    <value name="value">
                                      <block type="arithmetic">
                                        <field name="op">0</field>
                                        <value name="first">
                                          <block type="get">
                                            <field name="name">total</field>
                                          </block>
                                        </value>
                                        <value name="second">
                                          <block type="integer">
                                            <field name="value">8</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                  </block>
                                </statement>
                                <next>
                                  <block type="if">
                                    <value name="condition">
                                      <block type="compare">
                                        <field name="op">1</field>
                                        <value name="first">
                                          <block type="BUILTIN:ANALOG_READ">
                                            <value name="0">
                                              <block type="digital-pin">
                                                <field name="value">32</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                        <value name="second">
                                          <block type="get">
                                            <field name="name">threshold</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <statement name="then">
                                      <block type="set">
                                        <field name="name">total</field>
                                        <value name="value">
                                          <block type="arithmetic">
                                            <field name="op">0</field>
                                            <value name="first">
                                              <block type="get">
                                                <field name="name">total</field>
                                              </block>
                                            </value>
                                            <value name="second">
                                              <block type="integer">
                                                <field name="value">16</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                      </block>
                                    </statement>
                                    <next>
                                      <block type="if">
                                        <value name="condition">
                                          <block type="compare">
                                            <field name="op">1</field>
                                            <value name="first">
                                              <block type="BUILTIN:ANALOG_READ">
                                                <value name="0">
                                                  <block type="digital-pin">
                                                    <field name="value">35</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                            <value name="second">
                                              <block type="get">
                                                <field name="name">threshold</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                        <statement name="then">
                                          <block type="set">
                                            <field name="name">total</field>
                                            <value name="value">
                                              <block type="arithmetic">
                                                <field name="op">0</field>
                                                <value name="first">
                                                  <block type="get">
                                                    <field name="name">total</field>
                                                  </block>
                                                </value>
                                                <value name="second">
                                                  <block type="integer">
                                                    <field name="value">32</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                          </block>
                                        </statement>
                                        <next>
                                          <block type="return-value">
                                            <value name="value">
                                              <block type="get">
                                                <field name="name">total</field>
                                              </block>
                                            </value>
                                          </block>
                                        </next>
                                      </block>
                                    </next>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
      </block>
      <!-- pin count 2 -->
      <block type="func-def" collapsed="true">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
        </mutation>
        <field name="name">pin_count2</field>
        <statement name="body">
          <block type="sub-call">
            <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
          </mutation>
            <field name="name">debug_pins</field>
            <next>
              <block type="set">
                <field name="name">total</field>
                <value name="value">
                  <block type="integer">
                    <field name="value">0</field>
                  </block>
                </value>
                <next>
                  <block type="if">
                    <value name="condition">
                      <block type="compare">
                        <field name="op">1</field>
                        <value name="first">
                          <block type="BUILTIN:ANALOG_READ">
                            <value name="0">
                              <block type="digital-pin">
                                <field name="value">36</field>
                              </block>
                            </value>
                          </block>
                        </value>
                        <value name="second">
                          <block type="get">
                            <field name="name">threshold</field>
                          </block>
                        </value>
                      </block>
                    </value>
                    <statement name="then">
                      <block type="set">
                        <field name="name">total</field>
                        <value name="value">
                          <block type="arithmetic">
                            <field name="op">0</field>
                            <value name="first">
                              <block type="get">
                                <field name="name">total</field>
                              </block>
                            </value>
                            <value name="second">
                              <block type="integer">
                                <field name="value">1</field>
                              </block>
                            </value>
                          </block>
                        </value>
                      </block>
                    </statement>
                    <next>
                      <block type="if">
                        <value name="condition">
                          <block type="compare">
                            <field name="op">1</field>
                            <value name="first">
                              <block type="BUILTIN:ANALOG_READ">
                                <value name="0">
                                  <block type="digital-pin">
                                    <field name="value">34</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <value name="second">
                              <block type="get">
                                <field name="name">threshold</field>
                              </block>
                            </value>
                          </block>
                        </value>
                        <statement name="then">
                          <block type="set">
                            <field name="name">total</field>
                            <value name="value">
                              <block type="arithmetic">
                                <field name="op">0</field>
                                <value name="first">
                                  <block type="get">
                                    <field name="name">total</field>
                                  </block>
                                </value>
                                <value name="second">
                                  <block type="integer">
                                    <field name="value">1</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                          </block>
                        </statement>
                        <next>
                          <block type="if">
                            <value name="condition">
                              <block type="compare">
                                <field name="op">1</field>
                                <value name="first">
                                  <block type="BUILTIN:ANALOG_READ">
                                    <value name="0">
                                      <block type="digital-pin">
                                        <field name="value">39</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                                <value name="second">
                                  <block type="get">
                                    <field name="name">threshold</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <statement name="then">
                              <block type="set">
                                <field name="name">total</field>
                                <value name="value">
                                  <block type="arithmetic">
                                    <field name="op">0</field>
                                    <value name="first">
                                      <block type="get">
                                        <field name="name">total</field>
                                      </block>
                                    </value>
                                    <value name="second">
                                      <block type="integer">
                                        <field name="value">1</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                              </block>
                            </statement>
                            <next>
                              <block type="if">
                                <value name="condition">
                                  <block type="compare">
                                    <field name="op">1</field>
                                    <value name="first">
                                      <block type="BUILTIN:ANALOG_READ">
                                        <value name="0">
                                          <block type="digital-pin">
                                            <field name="value">33</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <value name="second">
                                      <block type="get">
                                        <field name="name">threshold</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                                <statement name="then">
                                  <block type="set">
                                    <field name="name">total</field>
                                    <value name="value">
                                      <block type="arithmetic">
                                        <field name="op">0</field>
                                        <value name="first">
                                          <block type="get">
                                            <field name="name">total</field>
                                          </block>
                                        </value>
                                        <value name="second">
                                          <block type="integer">
                                            <field name="value">1</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                  </block>
                                </statement>
                                <next>
                                  <block type="if">
                                    <value name="condition">
                                      <block type="compare">
                                        <field name="op">1</field>
                                        <value name="first">
                                          <block type="BUILTIN:ANALOG_READ">
                                            <value name="0">
                                              <block type="digital-pin">
                                                <field name="value">32</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                        <value name="second">
                                          <block type="get">
                                            <field name="name">threshold</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <statement name="then">
                                      <block type="set">
                                        <field name="name">total</field>
                                        <value name="value">
                                          <block type="arithmetic">
                                            <field name="op">0</field>
                                            <value name="first">
                                              <block type="get">
                                                <field name="name">total</field>
                                              </block>
                                            </value>
                                            <value name="second">
                                              <block type="integer">
                                                <field name="value">1</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                      </block>
                                    </statement>
                                    <next>
                                      <block type="if">
                                        <value name="condition">
                                          <block type="compare">
                                            <field name="op">1</field>
                                            <value name="first">
                                              <block type="BUILTIN:ANALOG_READ">
                                                <value name="0">
                                                  <block type="digital-pin">
                                                    <field name="value">35</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                            <value name="second">
                                              <block type="get">
                                                <field name="name">threshold</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                        <statement name="then">
                                          <block type="set">
                                            <field name="name">total</field>
                                            <value name="value">
                                              <block type="arithmetic">
                                                <field name="op">0</field>
                                                <value name="first">
                                                  <block type="get">
                                                    <field name="name">total</field>
                                                  </block>
                                                </value>
                                                <value name="second">
                                                  <block type="integer">
                                                    <field name="value">1</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                          </block>
                                        </statement>
                                        <next>
                                          <block type="return-value">
                                            <value name="value">
                                              <block type="arithmetic">
                                                <field name="op">1</field>
                                                <value name="first">
                                                  <block type="integer">
                                                    <field name="value">6</field>
                                                  </block>
                                                </value>
                                                <value name="second">
                                                  <block type="get">
                                                    <field name="name">total</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                          </block>
                                        </next>
                                      </block>
                                    </next>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
      </block>
      <!-- echo -->
      <block type="sub-def" collapsed="true">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
        </mutation>
        <field name="name">echo</field>
        <statement name="body">
          <block type="sub-call">
            <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
          </mutation>
            <field name="name">debug_pins</field>
            <next>
              <block type="set">
                <field name="name">row1</field>
                <value name="value">
                  <block type="binary">
                    <field name="value">00000000</field>
                  </block>
                </value>
                <next>
                  <block type="set">
                    <field name="name">row2</field>
                    <value name="value">
                      <block type="binary">
                        <field name="value">00000000</field>
                      </block>
                    </value>
                    <next>
                      <block type="set">
                        <field name="name">row3</field>
                        <value name="value">
                          <block type="binary">
                            <field name="value">00000000</field>
                          </block>
                        </value>
                        <next>
                          <block type="if">
                            <value name="condition">
                              <block type="compare">
                                <field name="op">0</field>
                                <value name="first">
                                  <block type="BUILTIN:ANALOG_READ">
                                    <value name="0">
                                      <block type="digital-pin">
                                        <field name="value">36</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                                <value name="second">
                                  <block type="get">
                                    <field name="name">threshold</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <statement name="then">
                              <block type="set">
                                <field name="name">row1</field>
                                <value name="value">
                                  <block type="binary">
                                    <field name="value">00011000</field>
                                  </block>
                                </value>
                              </block>
                            </statement>
                            <next>
                              <block type="if">
                                <value name="condition">
                                  <block type="compare">
                                    <field name="op">0</field>
                                    <value name="first">
                                      <block type="BUILTIN:ANALOG_READ">
                                        <value name="0">
                                          <block type="digital-pin">
                                            <field name="value">34</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <value name="second">
                                      <block type="get">
                                        <field name="name">threshold</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                                <statement name="then">
                                  <block type="set">
                                    <field name="name">row2</field>
                                    <value name="value">
                                      <block type="binary">
                                        <field name="value">01100000</field>
                                      </block>
                                    </value>
                                  </block>
                                </statement>
                                <next>
                                  <block type="if">
                                    <value name="condition">
                                      <block type="compare">
                                        <field name="op">0</field>
                                        <value name="first">
                                          <block type="BUILTIN:ANALOG_READ">
                                            <value name="0">
                                              <block type="digital-pin">
                                                <field name="value">39</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                        <value name="second">
                                          <block type="get">
                                            <field name="name">threshold</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <statement name="then">
                                      <block type="set">
                                        <field name="name">row2</field>
                                        <value name="value">
                                          <block type="arithmetic">
                                            <field name="op">0</field>
                                            <value name="first">
                                              <block type="get">
                                                <field name="name">row2</field>
                                              </block>
                                            </value>
                                            <value name="second">
                                              <block type="binary">
                                                <field name="value">00000110</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                      </block>
                                    </statement>
                                    <next>
                                      <block type="if">
                                        <value name="condition">
                                          <block type="compare">
                                            <field name="op">0</field>
                                            <value name="first">
                                              <block type="BUILTIN:ANALOG_READ">
                                                <value name="0">
                                                  <block type="digital-pin">
                                                    <field name="value">33</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                            <value name="second">
                                              <block type="get">
                                                <field name="name">threshold</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                        <statement name="then">
                                          <block type="set">
                                            <field name="name">row3</field>
                                            <value name="value">
                                              <block type="binary">
                                                <field name="value">11000000</field>
                                              </block>
                                            </value>
                                          </block>
                                        </statement>
                                        <next>
                                          <block type="if">
                                            <value name="condition">
                                              <block type="compare">
                                                <field name="op">0</field>
                                                <value name="first">
                                                  <block type="BUILTIN:ANALOG_READ">
                                                    <value name="0">
                                                      <block type="digital-pin">
                                                        <field name="value">32</field>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </value>
                                                <value name="second">
                                                  <block type="get">
                                                    <field name="name">threshold</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                            <statement name="then">
                                              <block type="set">
                                                <field name="name">row3</field>
                                                <value name="value">
                                                  <block type="arithmetic">
                                                    <field name="op">0</field>
                                                    <value name="first">
                                                      <block type="get">
                                                        <field name="name">row3</field>
                                                      </block>
                                                    </value>
                                                    <value name="second">
                                                      <block type="binary">
                                                        <field name="value">00011000</field>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </value>
                                              </block>
                                            </statement>
                                            <next>
                                              <block type="if">
                                                <value name="condition">
                                                  <block type="compare">
                                                    <field name="op">0</field>
                                                    <value name="first">
                                                      <block type="BUILTIN:ANALOG_READ">
                                                        <value name="0">
                                                          <block type="digital-pin">
                                                            <field name="value">35</field>
                                                          </block>
                                                        </value>
                                                      </block>
                                                    </value>
                                                    <value name="second">
                                                      <block type="get">
                                                        <field name="name">threshold</field>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </value>
                                                <statement name="then">
                                                  <block type="set">
                                                    <field name="name">row3</field>
                                                    <value name="value">
                                                      <block type="arithmetic">
                                                        <field name="op">0</field>
                                                        <value name="first">
                                                          <block type="get">
                                                            <field name="name">row3</field>
                                                          </block>
                                                        </value>
                                                        <value name="second">
                                                          <block type="binary">
                                                            <field name="value">00000011</field>
                                                          </block>
                                                        </value>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </statement>
                                                <next>
                                                  <block type="LED_MATRIX:SET_MATRIX">
                                                    <value name="0">
                                                      <block type="get">
                                                        <field name="name">display</field>
                                                      </block>
                                                    </value>
                                                    <value name="1">
                                                      <block type="binary">
                                                        <field name="value">00000000</field>
                                                      </block>
                                                    </value>
                                                    <value name="2">
                                                      <block type="get">
                                                        <field name="name">row3</field>
                                                      </block>
                                                    </value>
                                                    <value name="3">
                                                      <block type="binary">
                                                        <field name="value">00000000</field>
                                                      </block>
                                                    </value>
                                                    <value name="4">
                                                      <block type="get">
                                                        <field name="name">row2</field>
                                                      </block>
                                                    </value>
                                                    <value name="5">
                                                      <block type="binary">
                                                        <field name="value">00000000</field>
                                                      </block>
                                                    </value>
                                                    <value name="6">
                                                      <block type="get">
                                                        <field name="name">row1</field>
                                                      </block>
                                                    </value>
                                                    <value name="7">
                                                      <block type="binary">
                                                        <field name="value">00000000</field>
                                                      </block>
                                                    </value>
                                                    <value name="8">
                                                      <block type="binary">
                                                        <field name="value">00000000</field>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </next>
                                              </block>
                                            </next>
                                          </block>
                                        </next>
                                      </block>
                                    </next>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
      </block>
      <!-- calibrate -->
      <block type="sub-def" collapsed="true">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
        </mutation>
        <field name="name">calibrate</field>
        <statement name="body">
          <block type="BUILTIN:PRINT_STRING">
            <value name="0">
              <block type="string">
                <field name="value">Calibration start.</field>
              </block>
            </value>
            <next>
              <block type="LED_MATRIX:SET_MATRIX">
                <value name="0">
                  <block type="get">
                    <field name="name">display</field>
                  </block>
                </value>
                <value name="1">
                  <block type="binary">
                    <field name="value">00000000</field>
                  </block>
                </value>
                <value name="2">
                  <block type="binary">
                    <field name="value">00011110</field>
                  </block>
                </value>
                <value name="3">
                  <block type="binary">
                    <field name="value">00100110</field>
                  </block>
                </value>
                <value name="4">
                  <block type="binary">
                    <field name="value">01000000</field>
                  </block>
                </value>
                <value name="5">
                  <block type="binary">
                    <field name="value">01000000</field>
                  </block>
                </value>
                <value name="6">
                  <block type="binary">
                    <field name="value">00100110</field>
                  </block>
                </value>
                <value name="7">
                  <block type="binary">
                    <field name="value">00011110</field>
                  </block>
                </value>
                <value name="8">
                  <block type="binary">
                    <field name="value">00000000</field>
                  </block>
                </value>
                <next>
                  <block type="RGBLED:SET_LIGHT_COLOR">
                    <value name="0">
                      <block type="get">
                        <field name="name">lights</field>
                      </block>
                    </value>
                    <value name="1">
                      <block type="integer">
                        <field name="value">0</field>
                      </block>
                    </value>
                    <value name="2">
                      <block type="RGBLED:COLOR">
                        <value name="0">
                          <block type="integer">
                            <field name="value">255</field>
                          </block>
                        </value>
                        <value name="1">
                          <block type="integer">
                            <field name="value">0</field>
                          </block>
                        </value>
                        <value name="2">
                          <block type="integer">
                            <field name="value">0</field>
                          </block>
                        </value>
                      </block>
                    </value>
                    <next>
                      <block type="sub-call">
                        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="2">
                      </mutation>
                        <field name="name">wait_for_touch</field>
                        <value name="0">
                          <block type="integer">
                            <field name="value">100</field>
                          </block>
                        </value>
                        <value name="1">
                          <block type="bool">
                            <field name="value">0</field>
                          </block>
                        </value>
                        <next>
                          <block type="RGBLED:SET_LIGHT_COLOR">
                            <value name="0">
                              <block type="get">
                                <field name="name">lights</field>
                              </block>
                            </value>
                            <value name="1">
                              <block type="integer">
                                <field name="value">0</field>
                              </block>
                            </value>
                            <value name="2">
                              <block type="RGBLED:COLOR">
                                <value name="0">
                                  <block type="integer">
                                    <field name="value">255</field>
                                  </block>
                                </value>
                                <value name="1">
                                  <block type="integer">
                                    <field name="value">255</field>
                                  </block>
                                </value>
                                <value name="2">
                                  <block type="integer">
                                    <field name="value">0</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <next>
                              <block type="set">
                                <field name="name">time</field>
                                <value name="value">
                                  <block type="arithmetic">
                                    <field name="op">0</field>
                                    <value name="first">
                                      <block type="BUILTIN:TIME"/>
                                    </value>
                                    <value name="second">
                                      <block type="integer">
                                        <field name="value">1500</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                                <next>
                                  <block type="set">
                                    <field name="name">total</field>
                                    <value name="value">
                                      <block type="integer">
                                        <field name="value">0</field>
                                      </block>
                                    </value>
                                    <next>
                                      <block type="for">
                                        <field name="iterator">i</field>
                                        <value name="start">
                                          <block type="integer">
                                            <field name="value">0</field>
                                          </block>
                                        </value>
                                        <value name="end">
                                          <block type="integer">
                                            <field name="value">100</field>
                                          </block>
                                        </value>
                                        <statement name="body">
                                          <block type="if">
                                            <value name="condition">
                                              <block type="compare">
                                                <field name="op">0</field>
                                                <value name="first">
                                                  <block type="BUILTIN:ANALOG_READ">
                                                    <value name="0">
                                                      <block type="digital-pin">
                                                        <field name="value">36</field>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </value>
                                                <value name="second">
                                                  <block type="get">
                                                    <field name="name">total</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                            <statement name="then">
                                              <block type="set">
                                                <field name="name">total</field>
                                                <value name="value">
                                                  <block type="BUILTIN:ANALOG_READ">
                                                    <value name="0">
                                                      <block type="digital-pin">
                                                        <field name="value">36</field>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </value>
                                              </block>
                                            </statement>
                                            <next>
                                              <block type="if">
                                                <value name="condition">
                                                  <block type="compare">
                                                    <field name="op">0</field>
                                                    <value name="first">
                                                      <block type="BUILTIN:ANALOG_READ">
                                                        <value name="0">
                                                          <block type="digital-pin">
                                                            <field name="value">34</field>
                                                          </block>
                                                        </value>
                                                      </block>
                                                    </value>
                                                    <value name="second">
                                                      <block type="get">
                                                        <field name="name">total</field>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </value>
                                                <statement name="then">
                                                  <block type="set">
                                                    <field name="name">total</field>
                                                    <value name="value">
                                                      <block type="BUILTIN:ANALOG_READ">
                                                        <value name="0">
                                                          <block type="digital-pin">
                                                            <field name="value">34</field>
                                                          </block>
                                                        </value>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </statement>
                                                <next>
                                                  <block type="if">
                                                    <value name="condition">
                                                      <block type="compare">
                                                        <field name="op">0</field>
                                                        <value name="first">
                                                          <block type="BUILTIN:ANALOG_READ">
                                                            <value name="0">
                                                            <block type="digital-pin">
                                                            <field name="value">39</field>
                                                            </block>
                                                            </value>
                                                          </block>
                                                        </value>
                                                        <value name="second">
                                                          <block type="get">
                                                            <field name="name">total</field>
                                                          </block>
                                                        </value>
                                                      </block>
                                                    </value>
                                                    <statement name="then">
                                                      <block type="set">
                                                        <field name="name">total</field>
                                                        <value name="value">
                                                          <block type="BUILTIN:ANALOG_READ">
                                                            <value name="0">
                                                            <block type="digital-pin">
                                                            <field name="value">39</field>
                                                            </block>
                                                            </value>
                                                          </block>
                                                        </value>
                                                      </block>
                                                    </statement>
                                                    <next>
                                                      <block type="if">
                                                        <value name="condition">
                                                          <block type="compare">
                                                            <field name="op">0</field>
                                                            <value name="first">
                                                            <block type="BUILTIN:ANALOG_READ">
                                                            <value name="0">
                                                            <block type="digital-pin">
                                                            <field name="value">33</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </value>
                                                            <value name="second">
                                                            <block type="get">
                                                            <field name="name">total</field>
                                                            </block>
                                                            </value>
                                                          </block>
                                                        </value>
                                                        <statement name="then">
                                                          <block type="set">
                                                            <field name="name">total</field>
                                                            <value name="value">
                                                            <block type="BUILTIN:ANALOG_READ">
                                                            <value name="0">
                                                            <block type="digital-pin">
                                                            <field name="value">33</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </value>
                                                          </block>
                                                        </statement>
                                                        <next>
                                                          <block type="if">
                                                            <value name="condition">
                                                            <block type="compare">
                                                            <field name="op">0</field>
                                                            <value name="first">
                                                            <block type="BUILTIN:ANALOG_READ">
                                                            <value name="0">
                                                            <block type="digital-pin">
                                                            <field name="value">32</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </value>
                                                            <value name="second">
                                                            <block type="get">
                                                            <field name="name">total</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </value>
                                                            <statement name="then">
                                                            <block type="set">
                                                            <field name="name">total</field>
                                                            <value name="value">
                                                            <block type="BUILTIN:ANALOG_READ">
                                                            <value name="0">
                                                            <block type="digital-pin">
                                                            <field name="value">32</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </statement>
                                                            <next>
                                                            <block type="if">
                                                            <value name="condition">
                                                            <block type="compare">
                                                            <field name="op">0</field>
                                                            <value name="first">
                                                            <block type="BUILTIN:ANALOG_READ">
                                                            <value name="0">
                                                            <block type="digital-pin">
                                                            <field name="value">35</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </value>
                                                            <value name="second">
                                                            <block type="get">
                                                            <field name="name">total</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </value>
                                                            <statement name="then">
                                                            <block type="set">
                                                            <field name="name">total</field>
                                                            <value name="value">
                                                            <block type="BUILTIN:ANALOG_READ">
                                                            <value name="0">
                                                            <block type="digital-pin">
                                                            <field name="value">35</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </statement>
                                                            </block>
                                                            </next>
                                                          </block>
                                                        </next>
                                                      </block>
                                                    </next>
                                                  </block>
                                                </next>
                                              </block>
                                            </next>
                                          </block>
                                        </statement>
                                        <next>
                                          <block type="set">
                                            <field name="name">threshold</field>
                                            <value name="value">
                                              <block type="arithmetic">
                                                <field name="op">0</field>
                                                <value name="first">
                                                  <block type="arithmetic">
                                                    <field name="op">3</field>
                                                    <value name="first">
                                                      <block type="get">
                                                        <field name="name">total</field>
                                                      </block>
                                                    </value>
                                                    <value name="second">
                                                      <block type="integer">
                                                        <field name="value">2</field>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </value>
                                                <value name="second">
                                                  <block type="integer">
                                                    <field name="value">10</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                            <next>
                                              <block type="BUILTIN:PRINT_NUMBER">
                                                <value name="0">
                                                  <block type="get">
                                                    <field name="name">threshold</field>
                                                  </block>
                                                </value>
                                                <next>
                                                  <block type="RGBLED:SET_LIGHT_COLOR">
                                                    <value name="0">
                                                      <block type="get">
                                                        <field name="name">lights</field>
                                                      </block>
                                                    </value>
                                                    <value name="1">
                                                      <block type="integer">
                                                        <field name="value">0</field>
                                                      </block>
                                                    </value>
                                                    <value name="2">
                                                      <block type="RGBLED:COLOR">
                                                        <value name="0">
                                                          <block type="integer">
                                                            <field name="value">0</field>
                                                          </block>
                                                        </value>
                                                        <value name="1">
                                                          <block type="integer">
                                                            <field name="value">255</field>
                                                          </block>
                                                        </value>
                                                        <value name="2">
                                                          <block type="integer">
                                                            <field name="value">0</field>
                                                          </block>
                                                        </value>
                                                      </block>
                                                    </value>
                                                    <next>
                                                      <block type="LED_MATRIX:SET_MATRIX">
                                                        <value name="0">
                                                          <block type="get">
                                                            <field name="name">display</field>
                                                          </block>
                                                        </value>
                                                        <value name="1">
                                                          <block type="binary">
                                                            <field name="value">00000000</field>
                                                          </block>
                                                        </value>
                                                        <value name="2">
                                                          <block type="binary">
                                                            <field name="value">00000000</field>
                                                          </block>
                                                        </value>
                                                        <value name="3">
                                                          <block type="binary">
                                                            <field name="value">00000000</field>
                                                          </block>
                                                        </value>
                                                        <value name="4">
                                                          <block type="binary">
                                                            <field name="value">00000000</field>
                                                          </block>
                                                        </value>
                                                        <value name="5">
                                                          <block type="binary">
                                                            <field name="value">00000000</field>
                                                          </block>
                                                        </value>
                                                        <value name="6">
                                                          <block type="binary">
                                                            <field name="value">00000000</field>
                                                          </block>
                                                        </value>
                                                        <value name="7">
                                                          <block type="binary">
                                                            <field name="value">00000000</field>
                                                          </block>
                                                        </value>
                                                        <value name="8">
                                                          <block type="binary">
                                                            <field name="value">00000000</field>
                                                          </block>
                                                        </value>
                                                        <next>
                                                          <block type="BUILTIN:DELAY">
                                                            <value name="0">
                                                            <block type="integer">
                                                            <field name="value">1000</field>
                                                            </block>
                                                            </value>
                                                            <next>
                                                            <block type="BUILTIN:PRINT_STRING">
                                                            <value name="0">
                                                            <block type="string">
                                                            <field name="value">Calibration complete.</field>
                                                            </block>
                                                            </value>
                                                            </block>
                                                            </next>
                                                          </block>
                                                        </next>
                                                      </block>
                                                    </next>
                                                  </block>
                                                </next>
                                              </block>
                                            </next>
                                          </block>
                                        </next>
                                      </block>
                                    </next>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
      </block>
      <!-- debug_pins -->
      <block type="sub-def" collapsed="true">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
        </mutation>
        <field name="name">debug_pins</field>
        <statement name="body">
          <block type="if">
            <value name="condition">
              <block type="get">
                <field name="name">debug</field>
              </block>
            </value>
            <statement name="then">
              <block type="BUILTIN:PRINT_STRING">
                <value name="0">
                  <block type="string">
                    <field name="value">---</field>
                  </block>
                </value>
                <next>
                  <block type="BUILTIN:PRINT_NUMBER">
                    <value name="0">
                      <block type="BUILTIN:ANALOG_READ">
                        <value name="0">
                          <block type="digital-pin">
                            <field name="value">36</field>
                          </block>
                        </value>
                      </block>
                    </value>
                    <next>
                      <block type="BUILTIN:PRINT_NUMBER">
                        <value name="0">
                          <block type="BUILTIN:ANALOG_READ">
                            <value name="0">
                              <block type="digital-pin">
                                <field name="value">34</field>
                              </block>
                            </value>
                          </block>
                        </value>
                        <next>
                          <block type="BUILTIN:PRINT_NUMBER">
                            <value name="0">
                              <block type="BUILTIN:ANALOG_READ">
                                <value name="0">
                                  <block type="digital-pin">
                                    <field name="value">39</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <next>
                              <block type="BUILTIN:PRINT_NUMBER">
                                <value name="0">
                                  <block type="BUILTIN:ANALOG_READ">
                                    <value name="0">
                                      <block type="digital-pin">
                                        <field name="value">33</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                                <next>
                                  <block type="BUILTIN:PRINT_NUMBER">
                                    <value name="0">
                                      <block type="BUILTIN:ANALOG_READ">
                                        <value name="0">
                                          <block type="digital-pin">
                                            <field name="value">32</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <next>
                                      <block type="BUILTIN:PRINT_NUMBER">
                                        <value name="0">
                                          <block type="BUILTIN:ANALOG_READ">
                                            <value name="0">
                                              <block type="digital-pin">
                                                <field name="value">35</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                      </block>
                                    </next>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </statement>
          </block>
        </statement>
      </block>
      <!-- gate down -->
      <block type="sub-def" collapsed="true">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
        </mutation>
        <field name="name">gate_down</field>
        <statement name="body">
          <block type="LED_MATRIX:SET_MATRIX">
            <value name="0">
              <block type="get">
                <field name="name">display</field>
              </block>
            </value>
            <value name="1">
              <block type="binary">
                <field name="value">11111111</field>
              </block>
            </value>
            <value name="2">
              <block type="binary">
                <field name="value">11111111</field>
              </block>
            </value>
            <value name="3">
              <block type="binary">
                <field name="value">00000000</field>
              </block>
            </value>
            <value name="4">
              <block type="binary">
                <field name="value">00000000</field>
              </block>
            </value>
            <value name="5">
              <block type="binary">
                <field name="value">00000000</field>
              </block>
            </value>
            <value name="6">
              <block type="binary">
                <field name="value">00000000</field>
              </block>
            </value>
            <value name="7">
              <block type="binary">
                <field name="value">00000000</field>
              </block>
            </value>
            <value name="8">
              <block type="binary">
                <field name="value">00000000</field>
              </block>
            </value>
            <next>
              <block type="for">
                <field name="iterator">i</field>
                <value name="start">
                  <block type="integer">
                    <field name="value">0</field>
                  </block>
                </value>
                <value name="end">
                  <block type="integer">
                    <field name="value">6</field>
                  </block>
                </value>
                <statement name="body">
                  <block type="BUILTIN:DELAY">
                    <value name="0">
                      <block type="integer">
                        <field name="value">50</field>
                      </block>
                    </value>
                    <next>
                      <block type="LED_MATRIX:SHIFT_MATRIX">
                        <field name="0">3</field>
                        <value name="1">
                          <block type="get">
                            <field name="name">display</field>
                          </block>
                        </value>
                      </block>
                    </next>
                  </block>
                </statement>
              </block>
            </next>
          </block>
        </statement>
      </block>
      <!-- gate up -->
      <block type="sub-def" collapsed="true">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
        </mutation>
        <field name="name">gate_up</field>
        <statement name="body">
          <block type="LED_MATRIX:SET_MATRIX">
            <value name="0">
              <block type="get">
                <field name="name">display</field>
              </block>
            </value>
            <value name="1">
              <block type="binary">
                <field name="value">00000000</field>
              </block>
            </value>
            <value name="2">
              <block type="binary">
                <field name="value">00000000</field>
              </block>
            </value>
            <value name="3">
              <block type="binary">
                <field name="value">00000000</field>
              </block>
            </value>
            <value name="4">
              <block type="binary">
                <field name="value">00000000</field>
              </block>
            </value>
            <value name="5">
              <block type="binary">
                <field name="value">00000000</field>
              </block>
            </value>
            <value name="6">
              <block type="binary">
                <field name="value">00000000</field>
              </block>
            </value>
            <value name="7">
              <block type="binary">
                <field name="value">11111111</field>
              </block>
            </value>
            <value name="8">
              <block type="binary">
                <field name="value">11111111</field>
              </block>
            </value>
            <next>
              <block type="for">
                <field name="iterator">i</field>
                <value name="start">
                  <block type="integer">
                    <field name="value">0</field>
                  </block>
                </value>
                <value name="end">
                  <block type="integer">
                    <field name="value">8</field>
                  </block>
                </value>
                <statement name="body">
                  <block type="BUILTIN:DELAY">
                    <value name="0">
                      <block type="integer">
                        <field name="value">50</field>
                      </block>
                    </value>
                    <next>
                      <block type="LED_MATRIX:SHIFT_MATRIX">
                        <field name="0">1</field>
                        <value name="1">
                          <block type="get">
                            <field name="name">display</field>
                          </block>
                        </value>
                      </block>
                    </next>
                  </block>
                </statement>
              </block>
            </next>
          </block>
        </statement>
      </block>
      <!-- print bowl -->
      <block type="sub-def" collapsed="true">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="1">
        </mutation>
        <field name="name">print_bowl</field>
        <field name="arg0">bowl</field>
        <statement name="body">
          <block type="switch">
            <value name="value">
              <block type="get">
                <field name="name">bowl</field>
              </block>
            </value>
            <statement name="cases">
              <block type="switch-case">
                <value name="value">
                  <block type="integer">
                    <field name="value">1</field>
                  </block>
                </value>
                <statement name="body">
                  <block type="LED_MATRIX:SET_MATRIX">
                    <value name="0">
                      <block type="get">
                        <field name="name">display</field>
                      </block>
                    </value>
                    <value name="1">
                      <block type="binary">
                        <field name="value">00011000</field>
                      </block>
                    </value>
                    <value name="2">
                      <block type="binary">
                        <field name="value">00111000</field>
                      </block>
                    </value>
                    <value name="3">
                      <block type="binary">
                        <field name="value">00111000</field>
                      </block>
                    </value>
                    <value name="4">
                      <block type="binary">
                        <field name="value">00011000</field>
                      </block>
                    </value>
                    <value name="5">
                      <block type="binary">
                        <field name="value">00011000</field>
                      </block>
                    </value>
                    <value name="6">
                      <block type="binary">
                        <field name="value">00011000</field>
                      </block>
                    </value>
                    <value name="7">
                      <block type="binary">
                        <field name="value">00111100</field>
                      </block>
                    </value>
                    <value name="8">
                      <block type="binary">
                        <field name="value">00111100</field>
                      </block>
                    </value>
                  </block>
                </statement>
                <next>
                  <block type="switch-case">
                    <value name="value">
                      <block type="integer">
                        <field name="value">2</field>
                      </block>
                    </value>
                    <statement name="body">
                      <block type="LED_MATRIX:SET_MATRIX">
                        <value name="0">
                          <block type="get">
                            <field name="name">display</field>
                          </block>
                        </value>
                        <value name="1">
                          <block type="binary">
                            <field name="value">00111100</field>
                          </block>
                        </value>
                        <value name="2">
                          <block type="binary">
                            <field name="value">01111110</field>
                          </block>
                        </value>
                        <value name="3">
                          <block type="binary">
                            <field name="value">01100110</field>
                          </block>
                        </value>
                        <value name="4">
                          <block type="binary">
                            <field name="value">00001110</field>
                          </block>
                        </value>
                        <value name="5">
                          <block type="binary">
                            <field name="value">00011100</field>
                          </block>
                        </value>
                        <value name="6">
                          <block type="binary">
                            <field name="value">00111000</field>
                          </block>
                        </value>
                        <value name="7">
                          <block type="binary">
                            <field name="value">01111110</field>
                          </block>
                        </value>
                        <value name="8">
                          <block type="binary">
                            <field name="value">01111110</field>
                          </block>
                        </value>
                      </block>
                    </statement>
                    <next>
                      <block type="switch-default"/>
                    </next>
                  </block>
                </next>
              </block>
            </statement>
          </block>
        </statement>
      </block>
      <!-- wait_for_rack -->
      <block type="sub-def" collapsed="true">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
        </mutation>
        <field name="name">wait_for_rack</field>
        <statement name="body">
          <block type="BUILTIN:PIN_MODE">
            <field name="0">2</field>
            <value name="1">
              <block type="digital-pin">
                <field name="value">4</field>
              </block>
            </value>
            <next>
              <block type="LED_MATRIX:SET_MATRIX">
                <value name="0">
                  <block type="get">
                    <field name="name">display</field>
                  </block>
                </value>
                <value name="1">
                  <block type="binary">
                    <field name="value">00011000</field>
                  </block>
                </value>
                <value name="2">
                  <block type="binary">
                    <field name="value">00011000</field>
                  </block>
                </value>
                <value name="3">
                  <block type="binary">
                    <field name="value">00011000</field>
                  </block>
                </value>
                <value name="4">
                  <block type="binary">
                    <field name="value">00100100</field>
                  </block>
                </value>
                <value name="5">
                  <block type="binary">
                    <field name="value">00100100</field>
                  </block>
                </value>
                <value name="6">
                  <block type="binary">
                    <field name="value">00100100</field>
                  </block>
                </value>
                <value name="7">
                  <block type="binary">
                    <field name="value">00100100</field>
                  </block>
                </value>
                <value name="8">
                  <block type="binary">
                    <field name="value">00011000</field>
                  </block>
                </value>
                <next>
                  <block type="set">
                    <field name="name">count</field>
                    <value name="value">
                      <block type="integer">
                        <field name="value">0</field>
                      </block>
                    </value>
                    <next>
                      <block type="set">
                        <field name="name">frame_delay</field>
                        <value name="value">
                          <block type="integer">
                            <field name="value">0</field>
                          </block>
                        </value>
                        <next>
                          <block type="set">
                            <field name="name">touch_start</field>
                            <value name="value">
                              <block type="integer">
                                <field name="value">0</field>
                              </block>
                            </value>
                            <next>
                              <block type="while">
                                <value name="condition">
                                  <block type="bool">
                                    <field name="value">1</field>
                                  </block>
                                </value>
                                <statement name="body">
                                  <block type="if">
                                    <value name="condition">
                                      <block type="equality">
                                        <field name="op">0</field>
                                        <value name="first">
                                          <block type="get">
                                            <field name="name">touch_start</field>
                                          </block>
                                        </value>
                                        <value name="second">
                                          <block type="integer">
                                            <field name="value">0</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <statement name="then">
                                      <block type="if">
                                        <value name="condition">
                                          <block type="not">
                                            <value name="first">
                                              <block type="BUILTIN:DIGITAL_READ">
                                                <value name="0">
                                                  <block type="digital-pin">
                                                    <field name="value">4</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                        <statement name="then">
                                          <block type="set">
                                            <field name="name">touch_start</field>
                                            <value name="value">
                                              <block type="arithmetic">
                                                <field name="op">0</field>
                                                <value name="first">
                                                  <block type="BUILTIN:TIME"/>
                                                </value>
                                                <value name="second">
                                                  <block type="integer">
                                                    <field name="value">100</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                          </block>
                                        </statement>
                                      </block>
                                    </statement>
                                    <next>
                                      <block type="else">
                                        <statement name="then">
                                          <block type="if">
                                            <value name="condition">
                                              <block type="compare">
                                                <field name="op">0</field>
                                                <value name="first">
                                                  <block type="BUILTIN:TIME"/>
                                                </value>
                                                <value name="second">
                                                  <block type="get">
                                                    <field name="name">touch_start</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                            <statement name="then">
                                              <block type="while">
                                                <value name="condition">
                                                  <block type="not">
                                                    <value name="first">
                                                      <block type="BUILTIN:DIGITAL_READ">
                                                        <value name="0">
                                                          <block type="digital-pin">
                                                            <field name="value">4</field>
                                                          </block>
                                                        </value>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </value>
                                                <next>
                                                  <block type="LED_MATRIX:SET_MATRIX" collapsed="true">
                                                    <value name="0">
                                                      <block type="get">
                                                        <field name="name">display</field>
                                                      </block>
                                                    </value>
                                                    <value name="1">
                                                      <block type="binary">
                                                        <field name="value">00000000</field>
                                                      </block>
                                                    </value>
                                                    <value name="2">
                                                      <block type="binary">
                                                        <field name="value">00000000</field>
                                                      </block>
                                                    </value>
                                                    <value name="3">
                                                      <block type="binary">
                                                        <field name="value">00000000</field>
                                                      </block>
                                                    </value>
                                                    <value name="4">
                                                      <block type="binary">
                                                        <field name="value">00000000</field>
                                                      </block>
                                                    </value>
                                                    <value name="5">
                                                      <block type="binary">
                                                        <field name="value">00000000</field>
                                                      </block>
                                                    </value>
                                                    <value name="6">
                                                      <block type="binary">
                                                        <field name="value">00000000</field>
                                                      </block>
                                                    </value>
                                                    <value name="7">
                                                      <block type="binary">
                                                        <field name="value">00000000</field>
                                                      </block>
                                                    </value>
                                                    <value name="8">
                                                      <block type="binary">
                                                        <field name="value">00000000</field>
                                                      </block>
                                                    </value>
                                                    <next>
                                                      <block type="return-void"/>
                                                    </next>
                                                  </block>
                                                </next>
                                              </block>
                                            </statement>
                                            <next>
                                              <block type="if">
                                                <value name="condition">
                                                  <block type="not">
                                                    <value name="first">
                                                      <block type="BUILTIN:DIGITAL_READ">
                                                        <value name="0">
                                                          <block type="digital-pin">
                                                            <field name="value">4</field>
                                                          </block>
                                                        </value>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </value>
                                                <statement name="then">
                                                  <block type="set">
                                                    <field name="name">touch_start</field>
                                                    <value name="value">
                                                      <block type="integer">
                                                        <field name="value">0</field>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </statement>
                                              </block>
                                            </next>
                                          </block>
                                        </statement>
                                        <next>
                                          <block type="if">
                                            <value name="condition">
                                              <block type="compare">
                                                <field name="op">0</field>
                                                <value name="first">
                                                  <block type="BUILTIN:TIME"/>
                                                </value>
                                                <value name="second">
                                                  <block type="get">
                                                    <field name="name">frame_delay</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                            <statement name="then">
                                              <block type="set">
                                                <field name="name">frame_delay</field>
                                                <value name="value">
                                                  <block type="arithmetic">
                                                    <field name="op">0</field>
                                                    <value name="first">
                                                      <block type="BUILTIN:TIME"/>
                                                    </value>
                                                    <value name="second">
                                                      <block type="integer">
                                                        <field name="value">500</field>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </value>
                                                <next>
                                                  <block type="switch">
                                                    <value name="value">
                                                      <block type="get">
                                                        <field name="name">count</field>
                                                      </block>
                                                    </value>
                                                    <statement name="cases">
                                                      <block type="switch-case">
                                                        <value name="value">
                                                          <block type="integer">
                                                            <field name="value">0</field>
                                                          </block>
                                                        </value>
                                                        <statement name="body">
                                                          <block type="LED_MATRIX:SHIFT_MATRIX">
                                                            <field name="0">0</field>
                                                            <value name="1">
                                                              <block type="get">
                                                                <field name="name">display</field>
                                                              </block>
                                                            </value>
                                                          </block>
                                                        </statement>
                                                        <next>
                                                          <block type="switch-case">
                                                            <value name="value">
                                                              <block type="integer">
                                                                <field name="value">1</field>
                                                              </block>
                                                            </value>
                                                            <statement name="body">
                                                              <block type="LED_MATRIX:SHIFT_MATRIX">
                                                                <field name="0">2</field>
                                                                <value name="1">
                                                                  <block type="get">
                                                                    <field name="name">display</field>
                                                                  </block>
                                                                </value>
                                                              </block>
                                                            </statement>
                                                            <next>
                                                              <block type="switch-case">
                                                                <value name="value">
                                                                  <block type="integer">
                                                                    <field name="value">2</field>
                                                                  </block>
                                                                </value>
                                                                <statement name="body">
                                                                  <block type="LED_MATRIX:SHIFT_MATRIX">
                                                                    <field name="0">2</field>
                                                                    <value name="1">
                                                                      <block type="get">
                                                                        <field name="name">display</field>
                                                                      </block>
                                                                    </value>
                                                                  </block>
                                                                </statement>
                                                                <next>
                                                                  <block type="switch-case">
                                                                    <value name="value">
                                                                      <block type="integer">
                                                                        <field name="value">3</field>
                                                                      </block>
                                                                    </value>
                                                                    <statement name="body">
                                                                      <block type="LED_MATRIX:SHIFT_MATRIX">
                                                                        <field name="0">0</field>
                                                                        <value name="1">
                                                                          <block type="get">
                                                                            <field name="name">display</field>
                                                                          </block>
                                                                        </value>
                                                                      </block>
                                                                    </statement>
                                                                  </block>
                                                                </next>
                                                              </block>
                                                            </next>
                                                          </block>
                                                        </next>
                                                      </block>
                                                    </statement>
                                                    <next>
                                                      <block type="set">
                                                        <field name="name">count</field>
                                                        <value name="value">
                                                          <block type="arithmetic">
                                                            <field name="op">4</field>
                                                            <value name="first">
                                                              <block type="arithmetic">
                                                                <field name="op">0</field>
                                                                <value name="first">
                                                                  <block type="get">
                                                                    <field name="name">count</field>
                                                                  </block>
                                                                </value>
                                                                <value name="second">
                                                                  <block type="integer">
                                                                    <field name="value">1</field>
                                                                  </block>
                                                                </value>
                                                              </block>
                                                            </value>
                                                            <value name="second">
                                                              <block type="integer">
                                                                <field name="value">4</field>
                                                              </block>
                                                            </value>
                                                          </block>
                                                        </value>
                                                      </block>
                                                    </next>
                                                  </block>
                                                </next>
                                              </block>
                                            </statement>
                                          </block>
                                        </next>
                                      </block>
                                    </next>
                                  </block>
                                </statement>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
      </block>
    </xml>
  </xsl:template>
  <!-- TEMPLATES -->
  <!-- Translate p3_main to regular main -->
  <xsl:template match="block[@type='p3_main']">
    <block type="main">
      <statement name="setup">
        <block type="sub-call">
          <mutation num_arguments="0">
        </mutation>
          <field name="name">setup</field>
          <xsl:if test="statement/block">
            <next>
              <xsl:apply-templates select="statement/block"/>
            </next>
          </xsl:if>
        </block>
      </statement>
    </block>
  </xsl:template>
  <xsl:template match="block[@type='p3_pins']">
    <block type="sub-call">
      <mutation num_arguments="0">
    </mutation>
      <field name="name">loop_pins</field>
    </block>
  </xsl:template>
  <xsl:template match="block[@type='p3_game']">
    <block type="sub-call">
      <mutation num_arguments="0">
    </mutation>
      <field name="name">loop_game</field>
    </block>
  </xsl:template>
  <xsl:template match="block[@type='p3_speed']">
    <block type="set">
      <field name="name">speed</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:if test="field/text()='slow'">
            1000
          </xsl:if>
            <xsl:if test="field/text()='medium'">
            600
          </xsl:if>
            <xsl:if test="field/text()='fast'">
            200
          </xsl:if>
          </field>
        </block>
      </value>
      <!-- get next blocks -->
      <xsl:if test="*/block[@type='p3_matrix' or @type='p3_note' or @type='p3_speed']">
        <next>
          <xsl:apply-templates select="*/block[@type='p3_matrix' or @type='p3_note' or @type='p3_speed']"/>
        </next>
      </xsl:if>
    </block>
  </xsl:template>
  <xsl:template match="block[@type='p3_matrix']">
    <block type="LED_MATRIX:SET_MATRIX">
      <value name="0">
        <block type="get">
          <field name="name">display</field>
        </block>
      </value>
      <!-- get the rows -->
      <xsl:apply-templates select="statement/block"/>
      <next>
        <block type="BUILTIN:DELAY">
          <value name="0">
            <block type="get">
              <field name="name">speed</field>
            </block>
          </value>
          <!-- get next blocks -->
          <xsl:if test="*/block[@type='p3_matrix' or @type='p3_note' or @type='p3_speed']">
            <next>
              <xsl:apply-templates select="*/block[@type='p3_matrix' or @type='p3_note' or @type='p3_speed']"/>
            </next>
          </xsl:if>
        </block>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="block[@type='p3_matrix_row']">
    <!-- the parameter number is the number of ancestor rows plus one -->
    <value name="{count(ancestor::block[@type='p3_matrix_row']) + 1}">
      <block type="binary">
        <field name="value">
          <!-- get the columns -->
          <xsl:apply-templates select="field"/>
        </field>
      </block>
    </value>
    <xsl:apply-templates select="next/block[@type='p3_matrix_row']"/>
  </xsl:template>
  <!-- translate column TRUE/FALSE to 0/1 -->
  <xsl:template match="field[starts-with(@name,'col')]">
    <xsl:if test=".='TRUE'">1</xsl:if>
    <xsl:if test=".='FALSE'">0</xsl:if>
  </xsl:template>
  <!-- translate notes -->
  <xsl:template match="block[@type='p3_note']">
    <block type="TONES:PLAY_TONE" id="x">
      <value name="0">
        <block type="digital-pin" id="x">
          <field name="value">25</field>
        </block>
      </value>
      <value name="1">
        <block type="integer" id="x">
          <field name="value">
            <xsl:value-of select="field"/>
          </field>
        </block>
      </value>
      <next>
        <block type="BUILTIN:DELAY" id="x">
          <value name="0">
            <block type="get" id="x">
              <field name="name">speed</field>
            </block>
          </value>
          <xsl:choose>
            <xsl:when test="*/block[@type='p3_matrix' or @type='p3_speed']">
              <next>
                <block type="TONES:STOP_TONE">
                  <value name="0">
                    <block type="digital-pin">
                      <field name="value">25</field>
                    </block>
                  </value>
                  <next>
                    <xsl:apply-templates select="*/block[@type='p3_matrix' or @type='p3_speed']"/>
                  </next>
                </block>
              </next>
            </xsl:when>
            <xsl:when test="*/block[@type='p3_note']">
              <next>
                <xsl:apply-templates select="*/block[@type='p3_note']"/>
              </next>
            </xsl:when>
            <xsl:otherwise>
              <next>
                <block type="TONES:STOP_TONE">
                  <value name="0">
                    <block type="digital-pin">
                      <field name="value">25</field>
                    </block>
                  </value>
                </block>
              </next>
            </xsl:otherwise>
          </xsl:choose>
        </block>
      </next>
    </block>
  </xsl:template>
  <!-- define the strike, spare and partial functions -->
  <xsl:template match="block[@type='p3_strike' or @type='p3_spare' or @type='p3_partial']">
    <block type="sub-def">
      <mutation num_arguments="0"/>
      <field name="name">
        <xsl:value-of select="@type"/>
      </field>
      <xsl:if test="*/block[@type='p3_matrix' or @type='p3_note' or @type='p3_speed']">
        <statement name="body">
          <xsl:apply-templates select="*/block[@type='p3_matrix' or @type='p3_note' or @type='p3_speed']"/>
        </statement>
      </xsl:if>
    </block>
  </xsl:template>
</xsl:stylesheet>
