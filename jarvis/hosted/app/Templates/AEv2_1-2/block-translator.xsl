<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0" xpath-default-namespace="https://developers.google.com/blockly/xml">
  <xsl:template match="xml">
    <!--    When matching XML, populate the entire template program and for the setup    block, pull elements from within the art_electric block to initialize global    variables.  -->
    <xml>
      <!-- Global variable definitions -->
      <block type="global-variable">
        <field name="name">servo</field>
      </block>
      <block type="global-variable">
        <field name="name">mp3</field>
      </block>
      <block type="global-variable">
        <field name="name">sensor</field>
      </block>
      <block type="global-variable">
        <field name="name">arm_delay</field>
      </block>
      <block type="global-variable">
        <field name="name">stop_angle</field>
      </block>
      <block type="global-variable">
        <field name="name">start_angle</field>
      </block>
      <block type="global-variable">
        <field name="name">activate_motors</field>
      </block>
      <block type="global-variable">
        <field name="name">activate_lights</field>
      </block>
      <block type="global-variable">
        <field name="name">sound_index</field>
      </block>
      <block type="global-variable">
        <field name="name">sound1</field>
      </block>
      <block type="global-variable">
        <field name="name">sound3</field>
      </block>
      <block type="global-variable">
        <field name="name">sound2</field>
      </block>
      <block type="global-variable">
        <field name="name">is_playing</field>
      </block>
      <block type="global-variable">
        <field name="name">use_motor</field>
      </block>
      <block type="global-variable">
        <field name="name">lights</field>
      </block>
      <block type="global-variable">
        <field name="name">use_ultrasonic</field>
      </block>
      <block type="global-variable">
        <field name="name">sensor_distance</field>
      </block>
      <block type="global-variable">
        <field name="name">lights_mode</field>
      </block>
      <block type="global-variable">
        <field name="name">use_lights</field>
      </block>
      <block type="global-variable">
        <field name="name">lights_delay</field>
      </block>
      <block type="global-variable">
        <field name="name">use_sounds</field>
      </block>
      <block type="global-variable">
        <field name="name">light_1_red</field>
      </block>
      <block type="global-variable">
        <field name="name">light_1_green</field>
      </block>
      <block type="global-variable">
        <field name="name">light_1_blue</field>
      </block>
      <block type="global-variable">
        <field name="name">light_2_red</field>
      </block>
      <block type="global-variable">
        <field name="name">light_2_green</field>
      </block>
      <block type="global-variable">
        <field name="name">light_2_blue</field>
      </block>
      <block type="global-variable">
        <field name="name">light_3_red</field>
      </block>
      <block type="global-variable">
        <field name="name">light_3_green</field>
      </block>
      <block type="global-variable">
        <field name="name">light_3_blue</field>
      </block>
      <block type="global-variable">
        <field name="name">running_light</field>
      </block>
      <block type="global-variable">
        <field name="name">running_motor</field>
      </block>
      <block type="global-variable">
        <field name="name">wav_file</field>
      </block>
      <!-- Subroutines and threads -->
      <block type="sub-def">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0" />
        <field name="name">scroll</field>
        <statement name="body">
          <block type="set">
            <field name="name">count</field>
            <value name="value">
              <block type="integer">
                <field name="value">0</field>
              </block>
            </value>
            <next>
              <block type="while">
                <value name="condition">
                  <block type="get">
                    <field name="name">activate_lights</field>
                  </block>
                </value>
                <statement name="body">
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
                                  <block type="get">
                                    <field name="name">light_1_red</field>
                                  </block>
                                </value>
                                <value name="1">
                                  <block type="get">
                                    <field name="name">light_1_green</field>
                                  </block>
                                </value>
                                <value name="2">
                                  <block type="get">
                                    <field name="name">light_1_blue</field>
                                  </block>
                                </value>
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
                              <block type="RGBLED:SET_LIGHT_COLOR">
                                <value name="0">
                                  <block type="get">
                                    <field name="name">lights</field>
                                  </block>
                                </value>
                                <value name="1">
                                  <block type="integer">
                                    <field name="value">1</field>
                                  </block>
                                </value>
                                <value name="2">
                                  <block type="RGBLED:COLOR">
                                    <value name="0">
                                      <block type="get">
                                        <field name="name">light_2_red</field>
                                      </block>
                                    </value>
                                    <value name="1">
                                      <block type="get">
                                        <field name="name">light_2_green</field>
                                      </block>
                                    </value>
                                    <value name="2">
                                      <block type="get">
                                        <field name="name">light_2_blue</field>
                                      </block>
                                    </value>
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
                                  <block type="RGBLED:SET_LIGHT_COLOR">
                                    <value name="0">
                                      <block type="get">
                                        <field name="name">lights</field>
                                      </block>
                                    </value>
                                    <value name="1">
                                      <block type="integer">
                                        <field name="value">2</field>
                                      </block>
                                    </value>
                                    <value name="2">
                                      <block type="RGBLED:COLOR">
                                        <value name="0">
                                          <block type="get">
                                            <field name="name">light_3_red</field>
                                          </block>
                                        </value>
                                        <value name="1">
                                          <block type="get">
                                            <field name="name">light_3_green</field>
                                          </block>
                                        </value>
                                        <value name="2">
                                          <block type="get">
                                            <field name="name">light_3_blue</field>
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
                    </statement>
                    <next>
                      <block type="BUILTIN:DELAY">
                        <value name="0">
                          <block type="get">
                            <field name="name">lights_delay</field>
                          </block>
                        </value>
                        <next>
                          <block type="RGBLED:CLEAR_ALL">
                            <value name="0">
                              <block type="get">
                                <field name="name">lights</field>
                              </block>
                            </value>
                            <next>
                              <block type="set">
                                <field name="name">count</field>
                                <value name="value">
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
                                <next>
                                  <block type="if">
                                    <value name="condition">
                                      <block type="equality">
                                        <field name="op">0</field>
                                        <value name="first">
                                          <block type="get">
                                            <field name="name">count</field>
                                          </block>
                                        </value>
                                        <value name="second">
                                          <block type="integer">
                                            <field name="value">3</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <statement name="then">
                                      <block type="set">
                                        <field name="name">count</field>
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
      <block type="sub-def">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="5">
  </mutation>
        <field name="name">math_stuff</field>
        <field name="arg0">r</field>
        <field name="arg1">g</field>
        <field name="arg2">b</field>
        <field name="arg3">count</field>
        <field name="arg4">index</field>
        <statement name="body">
          <block type="RGBLED:SET_LIGHT_COLOR">
            <value name="0">
              <block type="get">
                <field name="name">lights</field>
              </block>
            </value>
            <value name="1">
              <block type="get">
                <field name="name">index</field>
              </block>
            </value>
            <value name="2">
              <block type="RGBLED:COLOR">
                <value name="0">
                  <block type="arithmetic">
                    <field name="op">3</field>
                    <value name="first">
                      <block type="arithmetic">
                        <field name="op">2</field>
                        <value name="first">
                          <block type="get">
                            <field name="name">r</field>
                          </block>
                        </value>
                        <value name="second">
                          <block type="get">
                            <field name="name">count</field>
                          </block>
                        </value>
                      </block>
                    </value>
                    <value name="second">
                      <block type="integer">
                        <field name="value">50</field>
                      </block>
                    </value>
                  </block>
                </value>
                <value name="1">
                  <block type="arithmetic">
                    <field name="op">3</field>
                    <value name="first">
                      <block type="arithmetic">
                        <field name="op">2</field>
                        <value name="first">
                          <block type="get">
                            <field name="name">g</field>
                          </block>
                        </value>
                        <value name="second">
                          <block type="get">
                            <field name="name">count</field>
                          </block>
                        </value>
                      </block>
                    </value>
                    <value name="second">
                      <block type="integer">
                        <field name="value">50</field>
                      </block>
                    </value>
                  </block>
                </value>
                <value name="2">
                  <block type="arithmetic">
                    <field name="op">3</field>
                    <value name="first">
                      <block type="arithmetic">
                        <field name="op">2</field>
                        <value name="first">
                          <block type="get">
                            <field name="name">b</field>
                          </block>
                        </value>
                        <value name="second">
                          <block type="get">
                            <field name="name">count</field>
                          </block>
                        </value>
                      </block>
                    </value>
                    <value name="second">
                      <block type="integer">
                        <field name="value">50</field>
                      </block>
                    </value>
                  </block>
                </value>
              </block>
            </value>
          </block>
        </statement>
      </block>
      <block type="sub-def">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
  </mutation>
        <field name="name">fade</field>
        <statement name="body">
          <block type="set">
            <field name="name">count</field>
            <value name="value">
              <block type="integer">
                <field name="value">0</field>
              </block>
            </value>
            <next>
              <block type="set">
                <field name="name">inc</field>
                <value name="value">
                  <block type="arithmetic">
                    <field name="op">3</field>
                    <value name="first">
                      <block type="get">
                        <field name="name">lights_delay</field>
                      </block>
                    </value>
                    <value name="second">
                      <block type="integer">
                        <field name="value">50</field>
                      </block>
                    </value>
                  </block>
                </value>
                <next>
                  <block type="while">
                    <value name="condition">
                      <block type="compare">
                        <field name="op">3</field>
                        <value name="first">
                          <block type="get">
                            <field name="name">count</field>
                          </block>
                        </value>
                        <value name="second">
                          <block type="integer">
                            <field name="value">50</field>
                          </block>
                        </value>
                      </block>
                    </value>
                    <statement name="body">
                      <block type="sub-call">
                        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="5">
                  </mutation>
                        <field name="name">math_stuff</field>
                        <value name="0">
                          <block type="get">
                            <field name="name">light_1_red</field>
                          </block>
                        </value>
                        <value name="1">
                          <block type="get">
                            <field name="name">light_1_green</field>
                          </block>
                        </value>
                        <value name="2">
                          <block type="get">
                            <field name="name">light_1_blue</field>
                          </block>
                        </value>
                        <value name="3">
                          <block type="get">
                            <field name="name">count</field>
                          </block>
                        </value>
                        <value name="4">
                          <block type="integer">
                            <field name="value">0</field>
                          </block>
                        </value>
                        <next>
                          <block type="sub-call">
                            <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="5">
                      </mutation>
                            <field name="name">math_stuff</field>
                            <value name="0">
                              <block type="get">
                                <field name="name">light_2_red</field>
                              </block>
                            </value>
                            <value name="1">
                              <block type="get">
                                <field name="name">light_2_green</field>
                              </block>
                            </value>
                            <value name="2">
                              <block type="get">
                                <field name="name">light_2_blue</field>
                              </block>
                            </value>
                            <value name="3">
                              <block type="get">
                                <field name="name">count</field>
                              </block>
                            </value>
                            <value name="4">
                              <block type="integer">
                                <field name="value">1</field>
                              </block>
                            </value>
                            <next>
                              <block type="sub-call">
                                <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="5">
                          </mutation>
                                <field name="name">math_stuff</field>
                                <value name="0">
                                  <block type="get">
                                    <field name="name">light_3_red</field>
                                  </block>
                                </value>
                                <value name="1">
                                  <block type="get">
                                    <field name="name">light_3_green</field>
                                  </block>
                                </value>
                                <value name="2">
                                  <block type="get">
                                    <field name="name">light_3_blue</field>
                                  </block>
                                </value>
                                <value name="3">
                                  <block type="get">
                                    <field name="name">count</field>
                                  </block>
                                </value>
                                <value name="4">
                                  <block type="integer">
                                    <field name="value">2</field>
                                  </block>
                                </value>
                                <next>
                                  <block type="set">
                                    <field name="name">count</field>
                                    <value name="value">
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
                                    <next>
                                      <block type="BUILTIN:DELAY">
                                        <value name="0">
                                          <block type="get">
                                            <field name="name">inc</field>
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
                    </statement>
                    <next>
                      <block type="set">
                        <field name="name">count</field>
                        <value name="value">
                          <block type="integer">
                            <field name="value">50</field>
                          </block>
                        </value>
                        <next>
                          <block type="while">
                            <value name="condition">
                              <block type="compare">
                                <field name="op">2</field>
                                <value name="first">
                                  <block type="get">
                                    <field name="name">count</field>
                                  </block>
                                </value>
                                <value name="second">
                                  <block type="integer">
                                    <field name="value">0</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <statement name="body">
                              <block type="sub-call">
                                <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="5">
                          </mutation>
                                <field name="name">math_stuff</field>
                                <value name="0">
                                  <block type="get">
                                    <field name="name">light_1_red</field>
                                  </block>
                                </value>
                                <value name="1">
                                  <block type="get">
                                    <field name="name">light_1_green</field>
                                  </block>
                                </value>
                                <value name="2">
                                  <block type="get">
                                    <field name="name">light_1_blue</field>
                                  </block>
                                </value>
                                <value name="3">
                                  <block type="get">
                                    <field name="name">count</field>
                                  </block>
                                </value>
                                <value name="4">
                                  <block type="integer">
                                    <field name="value">0</field>
                                  </block>
                                </value>
                                <next>
                                  <block type="sub-call">
                                    <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="5">
                              </mutation>
                                    <field name="name">math_stuff</field>
                                    <value name="0">
                                      <block type="get">
                                        <field name="name">light_2_red</field>
                                      </block>
                                    </value>
                                    <value name="1">
                                      <block type="get">
                                        <field name="name">light_2_green</field>
                                      </block>
                                    </value>
                                    <value name="2">
                                      <block type="get">
                                        <field name="name">light_2_blue</field>
                                      </block>
                                    </value>
                                    <value name="3">
                                      <block type="get">
                                        <field name="name">count</field>
                                      </block>
                                    </value>
                                    <value name="4">
                                      <block type="integer">
                                        <field name="value">1</field>
                                      </block>
                                    </value>
                                    <next>
                                      <block type="sub-call">
                                        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="5">
                                  </mutation>
                                        <field name="name">math_stuff</field>
                                        <value name="0">
                                          <block type="get">
                                            <field name="name">light_3_red</field>
                                          </block>
                                        </value>
                                        <value name="1">
                                          <block type="get">
                                            <field name="name">light_3_green</field>
                                          </block>
                                        </value>
                                        <value name="2">
                                          <block type="get">
                                            <field name="name">light_3_blue</field>
                                          </block>
                                        </value>
                                        <value name="3">
                                          <block type="get">
                                            <field name="name">count</field>
                                          </block>
                                        </value>
                                        <value name="4">
                                          <block type="integer">
                                            <field name="value">2</field>
                                          </block>
                                        </value>
                                        <next>
                                          <block type="set">
                                            <field name="name">count</field>
                                            <value name="value">
                                              <block type="arithmetic">
                                                <field name="op">1</field>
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
                                            <next>
                                              <block type="BUILTIN:DELAY">
                                                <value name="0">
                                                  <block type="get">
                                                    <field name="name">inc</field>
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
        </statement>
      </block>
      <block type="sub-def">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0" />
        <field name="name">pulse</field>
        <statement name="body">
          <block type="set">
            <field name="name">count</field>
            <value name="value">
              <block type="integer">
                <field name="value">0</field>
              </block>
            </value>
            <next>
              <block type="set">
                <field name="name">inc</field>
                <value name="value">
                  <block type="integer">
                    <field name="value">1</field>
                  </block>
                </value>
                <next>
                  <block type="while">
                    <value name="condition">
                      <block type="get">
                        <field name="name">activate_lights</field>
                      </block>
                    </value>
                    <statement name="body">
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
                                      <block type="get">
                                        <field name="name">light_1_red</field>
                                      </block>
                                    </value>
                                    <value name="1">
                                      <block type="get">
                                        <field name="name">light_1_green</field>
                                      </block>
                                    </value>
                                    <value name="2">
                                      <block type="get">
                                        <field name="name">light_1_blue</field>
                                      </block>
                                    </value>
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
                                  <block type="RGBLED:SET_LIGHT_COLOR">
                                    <value name="0">
                                      <block type="get">
                                        <field name="name">lights</field>
                                      </block>
                                    </value>
                                    <value name="1">
                                      <block type="integer">
                                        <field name="value">1</field>
                                      </block>
                                    </value>
                                    <value name="2">
                                      <block type="RGBLED:COLOR">
                                        <value name="0">
                                          <block type="get">
                                            <field name="name">light_2_red</field>
                                          </block>
                                        </value>
                                        <value name="1">
                                          <block type="get">
                                            <field name="name">light_2_green</field>
                                          </block>
                                        </value>
                                        <value name="2">
                                          <block type="get">
                                            <field name="name">light_2_blue</field>
                                          </block>
                                        </value>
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
                                      <block type="RGBLED:SET_LIGHT_COLOR">
                                        <value name="0">
                                          <block type="get">
                                            <field name="name">lights</field>
                                          </block>
                                        </value>
                                        <value name="1">
                                          <block type="integer">
                                            <field name="value">2</field>
                                          </block>
                                        </value>
                                        <value name="2">
                                          <block type="RGBLED:COLOR">
                                            <value name="0">
                                              <block type="get">
                                                <field name="name">light_3_red</field>
                                              </block>
                                            </value>
                                            <value name="1">
                                              <block type="get">
                                                <field name="name">light_3_green</field>
                                              </block>
                                            </value>
                                            <value name="2">
                                              <block type="get">
                                                <field name="name">light_3_blue</field>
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
                        </statement>
                        <next>
                          <block type="BUILTIN:DELAY">
                            <value name="0">
                              <block type="get">
                                <field name="name">lights_delay</field>
                              </block>
                            </value>
                            <next>
                              <block type="RGBLED:CLEAR_ALL">
                                <value name="0">
                                  <block type="get">
                                    <field name="name">lights</field>
                                  </block>
                                </value>
                                <next>
                                  <block type="set">
                                    <field name="name">count</field>
                                    <value name="value">
                                      <block type="arithmetic">
                                        <field name="op">0</field>
                                        <value name="first">
                                          <block type="get">
                                            <field name="name">count</field>
                                          </block>
                                        </value>
                                        <value name="second">
                                          <block type="get">
                                            <field name="name">inc</field>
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
                                                <field name="name">count</field>
                                              </block>
                                            </value>
                                            <value name="second">
                                              <block type="integer">
                                                <field name="value">3</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                        <statement name="then">
                                          <block type="set">
                                            <field name="name">inc</field>
                                            <value name="value">
                                              <block type="integer">
                                                <field name="value">-1</field>
                                              </block>
                                            </value>
                                            <next>
                                              <block type="set">
                                                <field name="name">count</field>
                                                <value name="value">
                                                  <block type="integer">
                                                    <field name="value">1</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </next>
                                          </block>
                                        </statement>
                                        <next>
                                          <block type="else-if">
                                            <value name="condition">
                                              <block type="equality">
                                                <field name="op">0</field>
                                                <value name="first">
                                                  <block type="get">
                                                    <field name="name">count</field>
                                                  </block>
                                                </value>
                                                <value name="second">
                                                  <block type="integer">
                                                    <field name="value">-1</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                            <statement name="then">
                                              <block type="set">
                                                <field name="name">inc</field>
                                                <value name="value">
                                                  <block type="integer">
                                                    <field name="value">1</field>
                                                  </block>
                                                </value>
                                                <next>
                                                  <block type="set">
                                                    <field name="name">count</field>
                                                    <value name="value">
                                                      <block type="integer">
                                                        <field name="value">1</field>
                                                      </block>
                                                    </value>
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
                </next>
              </block>
            </next>
          </block>
        </statement>
      </block>
      <block type="thread">
        <field name="name">lights_thread</field>
        <statement name="setup">
          <block type="set">
            <field name="name">lights</field>
            <value name="value">
              <block type="RGBLED:NEW_LIGHT_STRAND">
                <value name="0">
                  <block type="digital-pin">
                    <field name="value">17</field>
                  </block>
                </value>
                <value name="1">
                  <block type="integer">
                    <field name="value">3</field>
                  </block>
                </value>
              </block>
            </value>
            <next>
              <block type="set">
                <field name="name">activate_lights</field>
                <value name="value">
                  <block type="bool">
                    <field name="value">0</field>
                  </block>
                </value>
                <next>
                  <block type="set">
                    <field name="name">running_light</field>
                    <value name="value">
                      <block type="bool">
                        <field name="value">0</field>
                      </block>
                    </value>
                  </block>
                </next>
              </block>
            </next>
          </block>
        </statement>
        <statement name="loop">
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
                    <field name="name">activate_lights</field>
                  </block>
                </value>
                <statement name="then">
                  <block type="while">
                    <value name="condition">
                      <block type="get">
                        <field name="name">activate_lights</field>
                      </block>
                    </value>
                    <statement name="body">
                      <block type="switch">
                        <value name="value">
                          <block type="get">
                            <field name="name">lights_mode</field>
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
                              <block type="sub-call">
                                <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0" />
                                <field name="name">blink</field>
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
                                  <block type="sub-call">
                                    <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0" />
                                    <field name="name">fade</field>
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
                                      <block type="sub-call">
                                        <mutation xmlns="http://www.w3.org/1999/xhtml"
                                          num_arguments="0" />
                                        <field name="name">pulse</field>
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
                                          <block type="sub-call">
                                            <mutation xmlns="http://www.w3.org/1999/xhtml"
                                              num_arguments="0" />
                                            <field name="name">scroll</field>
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
                          <block type="RGBLED:CLEAR_ALL">
                            <value name="0">
                              <block type="get">
                                <field name="name">lights</field>
                              </block>
                            </value>
                            <next>
                              <block type="BUILTIN:DELAY">
                                <value name="0">
                                  <block type="get">
                                    <field name="name">lights_delay</field>
                                  </block>
                                </value>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </statement>
                    <next>
                      <block type="set">
                        <field name="name">running_light</field>
                        <value name="value">
                          <block type="bool">
                            <field name="value">0</field>
                          </block>
                        </value>
                      </block>
                    </next>
                  </block>
                </statement>
              </block>
            </statement>
          </block>
        </statement>
      </block>
      <block type="thread">
        <field name="name">motor_thread</field>
        <block xmlns="https://developers.google.com/blockly/xml" type="sub-def" x="609.3815104166666" y="1426.3216145833335">
          <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0" />
          <field name="name">pulse</field>
          <statement name="body">
            <block type="set">
              <field name="name">count</field>
              <value name="value">
                <block type="integer">
                  <field name="value">0</field>
                </block>
              </value>
              <next>
                <block type="set">
                  <field name="name">inc</field>
                  <value name="value">
                    <block type="integer">
                      <field name="value">1</field>
                    </block>
                  </value>
                  <next>
                    <block type="while">
                      <value name="condition">
                        <block type="get">
                          <field name="name">activate_lights</field>
                        </block>
                      </value>
                      <statement name="body">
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
                                        <block type="get">
                                          <field name="name">light_1_red</field>
                                        </block>
                                      </value>
                                      <value name="1">
                                        <block type="get">
                                          <field name="name">light_1_green</field>
                                        </block>
                                      </value>
                                      <value name="2">
                                        <block type="get">
                                          <field name="name">light_1_blue</field>
                                        </block>
                                      </value>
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
                                    <block type="RGBLED:SET_LIGHT_COLOR">
                                      <value name="0">
                                        <block type="get">
                                          <field name="name">lights</field>
                                        </block>
                                      </value>
                                      <value name="1">
                                        <block type="integer">
                                          <field name="value">1</field>
                                        </block>
                                      </value>
                                      <value name="2">
                                        <block type="RGBLED:COLOR">
                                          <value name="0">
                                            <block type="get">
                                              <field name="name">light_2_red</field>
                                            </block>
                                          </value>
                                          <value name="1">
                                            <block type="get">
                                              <field name="name">light_2_green</field>
                                            </block>
                                          </value>
                                          <value name="2">
                                            <block type="get">
                                              <field name="name">light_2_blue</field>
                                            </block>
                                          </value>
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
                                        <block type="RGBLED:SET_LIGHT_COLOR">
                                          <value name="0">
                                            <block type="get">
                                              <field name="name">lights</field>
                                            </block>
                                          </value>
                                          <value name="1">
                                            <block type="integer">
                                              <field name="value">2</field>
                                            </block>
                                          </value>
                                          <value name="2">
                                            <block type="RGBLED:COLOR">
                                              <value name="0">
                                                <block type="get">
                                                  <field name="name">light_3_red</field>
                                                </block>
                                              </value>
                                              <value name="1">
                                                <block type="get">
                                                  <field name="name">light_3_green</field>
                                                </block>
                                              </value>
                                              <value name="2">
                                                <block type="get">
                                                  <field name="name">light_3_blue</field>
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
                          </statement>
                          <next>
                            <block type="BUILTIN:DELAY">
                              <value name="0">
                                <block type="get">
                                  <field name="name">lights_delay</field>
                                </block>
                              </value>
                              <next>
                                <block type="RGBLED:CLEAR_ALL">
                                  <value name="0">
                                    <block type="get">
                                      <field name="name">lights</field>
                                    </block>
                                  </value>
                                  <next>
                                    <block type="set">
                                      <field name="name">count</field>
                                      <value name="value">
                                        <block type="arithmetic">
                                          <field name="op">0</field>
                                          <value name="first">
                                            <block type="get">
                                              <field name="name">count</field>
                                            </block>
                                          </value>
                                          <value name="second">
                                            <block type="get">
                                              <field name="name">inc</field>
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
                                                  <field name="name">count</field>
                                                </block>
                                              </value>
                                              <value name="second">
                                                <block type="integer">
                                                  <field name="value">3</field>
                                                </block>
                                              </value>
                                            </block>
                                          </value>
                                          <statement name="then">
                                            <block type="set">
                                              <field name="name">inc</field>
                                              <value name="value">
                                                <block type="integer">
                                                  <field name="value">-1</field>
                                                </block>
                                              </value>
                                              <next>
                                                <block type="set">
                                                  <field name="name">count</field>
                                                  <value name="value">
                                                    <block type="integer">
                                                      <field name="value">1</field>
                                                    </block>
                                                  </value>
                                                </block>
                                              </next>
                                            </block>
                                          </statement>
                                          <next>
                                            <block type="else-if">
                                              <value name="condition">
                                                <block type="equality">
                                                  <field name="op">0</field>
                                                  <value name="first">
                                                    <block type="get">
                                                      <field name="name">count</field>
                                                    </block>
                                                  </value>
                                                  <value name="second">
                                                    <block type="integer">
                                                      <field name="value">-1</field>
                                                    </block>
                                                  </value>
                                                </block>
                                              </value>
                                              <statement name="then">
                                                <block type="set">
                                                  <field name="name">inc</field>
                                                  <value name="value">
                                                    <block type="integer">
                                                      <field name="value">1</field>
                                                    </block>
                                                  </value>
                                                  <next>
                                                    <block type="set">
                                                      <field name="name">count</field>
                                                      <value name="value">
                                                        <block type="integer">
                                                          <field name="value">1</field>
                                                        </block>
                                                      </value>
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
                  </next>
                </block>
              </next>
            </block>
          </statement>
        </block>
        <statement name="setup">
          <block type="set">
            <field name="name">servo</field>
            <value name="value">
              <block type="SERVO_MOTOR:NEW_SERVO_MOTOR">
                <value name="0">
                  <block type="digital-pin">
                    <field name="value">14</field>
                  </block>
                </value>
              </block>
            </value>
            <next>
              <block type="SERVO_MOTOR:ATTACH_SERVO">
                <value name="0">
                  <block type="get">
                    <field name="name">servo</field>
                  </block>
                </value>
                <next>
                  <block type="SERVO_MOTOR:WRITE_SERVO">
                    <value name="0">
                      <block type="get">
                        <field name="name">servo</field>
                      </block>
                    </value>
                    <value name="1">
                      <block type="get">
                        <field name="name">start_angle</field>
                      </block>
                    </value>
                    <next>
                      <block type="SERVO_MOTOR:DETACH_SERVO">
                        <value name="0">
                          <block type="get">
                            <field name="name">servo</field>
                          </block>
                        </value>
                        <next>
                          <block type="set">
                            <field name="name">activate_motors</field>
                            <value name="value">
                              <block type="bool">
                                <field name="value">0</field>
                              </block>
                            </value>
                            <next>
                              <block type="set">
                                <field name="name">running_motor</field>
                                <value name="value">
                                  <block type="bool">
                                    <field name="value">0</field>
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
        <statement name="loop">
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
                    <field name="name">activate_motors</field>
                  </block>
                </value>
                <statement name="then">
                  <block type="SERVO_MOTOR:ATTACH_SERVO">
                    <value name="0">
                      <block type="get">
                        <field name="name">servo</field>
                      </block>
                    </value>
                    <next>
                      <block type="while">
                        <value name="condition">
                          <block type="get">
                            <field name="name">activate_motors</field>
                          </block>
                        </value>
                        <statement name="body">
                          <block type="SERVO_MOTOR:WRITE_SERVO">
                            <value name="0">
                              <block type="get">
                                <field name="name">servo</field>
                              </block>
                            </value>
                            <value name="1">
                              <block type="get">
                                <field name="name">stop_angle</field>
                              </block>
                            </value>
                            <next>
                              <block type="BUILTIN:DELAY">
                                <value name="0">
                                  <block type="get">
                                    <field name="name">arm_delay</field>
                                  </block>
                                </value>
                                <next>
                                  <block type="SERVO_MOTOR:WRITE_SERVO">
                                    <value name="0">
                                      <block type="get">
                                        <field name="name">servo</field>
                                      </block>
                                    </value>
                                    <value name="1">
                                      <block type="get">
                                        <field name="name">start_angle</field>
                                      </block>
                                    </value>
                                    <next>
                                      <block type="BUILTIN:DELAY">
                                        <value name="0">
                                          <block type="get">
                                            <field name="name">arm_delay</field>
                                          </block>
                                        </value>
                                      </block>
                                    </next>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </statement>
                        <next>
                          <block type="SERVO_MOTOR:DETACH_SERVO">
                            <value name="0">
                              <block type="get">
                                <field name="name">servo</field>
                              </block>
                            </value>
                            <next>
                              <block type="set">
                                <field name="name">running_motor</field>
                                <value name="value">
                                  <block type="bool">
                                    <field name="value">0</field>
                                  </block>
                                </value>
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
        </statement>
      </block>
      <block type="sub-def">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
        </mutation>
        <field name="name">blink</field>
        <statement name="body">
          <block type="if">
            <value name="condition">
              <block type="get">
                <field name="name">activate_lights</field>
              </block>
            </value>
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
                      <block type="get">
                        <field name="name">light_1_red</field>
                      </block>
                    </value>
                    <value name="1">
                      <block type="get">
                        <field name="name">light_1_green</field>
                      </block>
                    </value>
                    <value name="2">
                      <block type="get">
                        <field name="name">light_1_blue</field>
                      </block>
                    </value>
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
                        <field name="value">1</field>
                      </block>
                    </value>
                    <value name="2">
                      <block type="RGBLED:COLOR">
                        <value name="0">
                          <block type="get">
                            <field name="name">light_2_red</field>
                          </block>
                        </value>
                        <value name="1">
                          <block type="get">
                            <field name="name">light_2_green</field>
                          </block>
                        </value>
                        <value name="2">
                          <block type="get">
                            <field name="name">light_2_blue</field>
                          </block>
                        </value>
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
                            <field name="value">2</field>
                          </block>
                        </value>
                        <value name="2">
                          <block type="RGBLED:COLOR">
                            <value name="0">
                              <block type="get">
                                <field name="name">light_3_red</field>
                              </block>
                            </value>
                            <value name="1">
                              <block type="get">
                                <field name="name">light_3_green</field>
                              </block>
                            </value>
                            <value name="2">
                              <block type="get">
                                <field name="name">light_3_blue</field>
                              </block>
                            </value>
                          </block>
                        </value>
                        <next>
                          <block type="BUILTIN:DELAY">
                            <value name="0">
                              <block type="get">
                                <field name="name">lights_delay</field>
                              </block>
                            </value>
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

      <block type="func-def">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="1"></mutation>
        <field name="name">get_sound</field>
        <field name="arg0">track</field>
        <statement name="body">
          <block type="if" collapsed="true">
            <value name="condition">
              <block type="FILE:CLOSE">
                <value name="0">
                  <block type="get">
                    <field name="name">wav_file</field>
                  </block>
                </value>
              </block>
            </value>
            <next>
              <block type="set">
                <field name="name">folder</field>
                <value name="value">
                  <block type="FILE:OPEN">
                    <value name="0">
                      <block type="string">
                        <field name="value">/mp3</field>
                      </block>
                    </value>
                    <value name="1">
                      <block type="FILE:FILE_FLAGS">
                        <field name="value">1</field>
                      </block>
                    </value>
                  </block>
                </value>
                <next>
                  <block type="set">
                    <field name="name">wav_file</field>
                    <value name="value">
                      <block type="integer">
                        <field name="value">-1</field>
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
                          <block type="set">
                            <field name="name">entry</field>
                            <value name="value">
                              <block type="FILE:DIR_NEXT">
                                <value name="0">
                                  <block type="get">
                                    <field name="name">folder</field>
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
                                        <field name="name">entry</field>
                                      </block>
                                    </value>
                                    <value name="second">
                                      <block type="integer">
                                        <field name="value">-1</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                                <statement name="then">
                                  <block type="break" />
                                </statement>
                                <next>
                                  <block type="if">
                                    <value name="condition">
                                      <block type="not">
                                        <value name="first">
                                          <block type="FILE:IS_DIR">
                                            <value name="0">
                                              <block type="get">
                                                <field name="name">entry</field>
                                              </block>
                                            </value>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <statement name="then">
                                      <block type="set" collapsed="true">
                                        <field name="name">file_number</field>
                                        <value name="value">
                                          <block type="STRING:STRING_TO_NUMBER">
                                            <value name="0">
                                              <block type="STRING:SUBSTR">
                                                <value name="0">
                                                  <block type="FILE:NAME">
                                                    <value name="0">
                                                      <block type="get">
                                                        <field name="name">entry</field>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </value>
                                                <value name="1">
                                                  <block type="integer">
                                                    <field name="value">5</field>
                                                  </block>
                                                </value>
                                                <value name="2">
                                                  <block type="integer">
                                                    <field name="value">4</field>
                                                  </block>
                                                </value>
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
                                                    <field name="name">file_number</field>
                                                  </block>
                                                </value>
                                                <value name="second">
                                                  <block type="get">
                                                    <field name="name">track</field>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                            <statement name="then">
                                              <block type="set">
                                                <field name="name">wav_file</field>
                                                <value name="value">
                                                  <block type="get">
                                                    <field name="name">entry</field>
                                                  </block>
                                                </value>                                                  
                                                <next>
                                                  <block type="break" />
                                                </next>
                                              </block>
                                            </statement>
                                          </block>
                                        </next>
                                      </block>
                                    </statement>
                                    <next>
                                      <block type="if">
                                        <value name="condition">
                                          <block type="FILE:CLOSE">
                                            <value name="0">
                                              <block type="get">
                                                <field name="name">entry</field>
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
                        </statement>
                        <next>
                          <block type="if">
                            <value name="condition">
                              <block type="FILE:CLOSE">
                                <value name="0">
                                  <block type="get">
                                    <field name="name">folder</field>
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
                                        <field name="name">wav_file</field>
                                      </block>
                                    </value>
                                    <value name="second">
                                      <block type="integer">
                                        <field name="value">-1</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                                <statement name="then">
                                  <block type="set">
                                    <field name="name">wav_file</field>
                                    <value name="value">
                                      <block type="FILE:OPEN">
                                        <value name="0">
                                          <block type="string">
                                            <field name="value">/Fanfare60.wav</field>
                                          </block>
                                        </value>
                                        <value name="1">
                                          <block type="FILE:FILE_FLAGS">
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
                                      <block type="TONES:NEW_FILE">
                                        <value name="0">
                                          <block type="get">
                                            <field name="name">wav_file</field>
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

      <block type="sub-def">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0"></mutation>
        <field name="name">play_sound</field>
        <statement name="body">
          <block type="set">
            <field name="name">count</field>
            <value name="value">
              <block type="integer">
                <field name="value">1</field>
              </block>
            </value>
            <next>
              <block type="if">
                <value name="condition">
                  <block type="not">
                    <value name="first">
                      <block type="get">
                        <field name="name">use_ultrasonic</field>
                      </block>
                    </value>
                  </block>
                </value>
                <statement name="then">
                  <block type="set">
                    <field name="name">count</field>
                    <value name="value">
                      <block type="integer">
                        <field name="value">3</field>
                      </block>
                    </value>
                  </block>
                </statement>
                <next>
                  <block type="for">
                    <field name="iterator">i</field>
                    <value name="start">
                      <block type="integer">
                        <field name="value">0</field>
                      </block>
                    </value>
                    <value name="end">
                      <block type="get">
                        <field name="name">count</field>
                      </block>
                    </value>
                    <statement name="body">
                      <block type="switch">
                        <value name="value">
                          <block type="get">
                            <field name="name">sound_index</field>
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
                              <block type="set">
                                <field name="name">track_to_play</field>
                                <value name="value">
                                  <block type="get">
                                    <field name="name">sound1</field>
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
                                  <block type="set">
                                    <field name="name">track_to_play</field>
                                    <value name="value">
                                      <block type="get">
                                        <field name="name">sound2</field>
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
                                      <block type="set">
                                        <field name="name">track_to_play</field>
                                        <value name="value">
                                          <block type="get">
                                            <field name="name">sound3</field>
                                          </block>
                                        </value>
                                      </block>
                                    </statement>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </statement>
                        <next>
                          <block type="set">
                            <field name="name">sound_index</field>
                            <value name="value">
                              <block type="arithmetic">
                                <field name="op">4</field>
                                <value name="first">
                                  <block type="arithmetic">
                                    <field name="op">0</field>
                                    <value name="first">
                                      <block type="get">
                                        <field name="name">sound_index</field>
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
                                    <field name="value">3</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <next>

                                  <block type="set">
                                    <field name="name">file</field>
                                    <value name="value">
                                      <block type="func-call">
                                        <mutation xmlns="http://www.w3.org/1999/xhtml"
                                          num_arguments="1"></mutation>
                                        <field name="name">get_sound</field>
                                        <value name="0">
                                          <block type="get">
                                            <field name="name">track_to_play</field>
                                          </block>
                                        </value>
                                      </block>
                                    </value>
                                    <next>
                                      <block type="TONES:PLAY_SOUND">
                                        <value name="0">
                                          <block type="get">
                                            <field name="name">file</field>
                                          </block>
                                        </value>
                                        <next>
                                          <block type="while">
                                            <value name="condition">
                                              <block type="not">
                                                <value name="first">
                                                  <block type="TONES:IS_FINISHED">
                                                    <value name="0">
                                                      <block type="get">
                                                        <field name="name">file</field>
                                                      </block>
                                                    </value>
                                                  </block>
                                                </value>
                                              </block>
                                            </value>
                                            <next>
                                              <block type="BUILTIN:DELAY">
                                                <value name="0">
                                                  <block type="integer">
                                                    <field name="value">250</field>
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
            </next>
          </block>
        </statement>
      </block>

      <block type="sub-def">
        <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
      </mutation>
        <field name="name">all</field>
        <statement name="body">
          <block type="if">
            <value name="condition">
              <block type="get">
                <field name="name">use_lights</field>
              </block>
            </value>
            <statement name="then">
              <block type="set">
                <field name="name">running_light</field>
                <value name="value">
                  <block type="bool">
                    <field name="value">1</field>
                  </block>
                </value>
                <next>
                  <block type="set">
                    <field name="name">activate_lights</field>
                    <value name="value">
                      <block type="bool">
                        <field name="value">1</field>
                      </block>
                    </value>
                  </block>
                </next>
              </block>
            </statement>
            <next>
              <block type="if">
                <value name="condition">
                  <block type="get">
                    <field name="name">use_motor</field>
                  </block>
                </value>
                <statement name="then">
                  <block type="set">
                    <field name="name">running_motor</field>
                    <value name="value">
                      <block type="bool">
                        <field name="value">1</field>
                      </block>
                    </value>
                    <next>
                      <block type="set">
                        <field name="name">activate_motors</field>
                        <value name="value">
                          <block type="bool">
                            <field name="value">1</field>
                          </block>
                        </value>
                      </block>
                    </next>
                  </block>
                </statement>
                <next>
                  <block type="set">
                    <field name="name">start</field>
                    <value name="value">
                      <block type="BUILTIN:TIME"/>
                    </value>
                    <next>
                      <block type="if">
                        <value name="condition">
                          <block type="get">
                            <field name="name">use_sounds</field>
                          </block>
                        </value>
                        <statement name="then">
                          <block type="sub-call">
                            <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                          </mutation>
                            <field name="name">play_sound</field>
                          </block>
                        </statement>
                        <next>
                          <block type="while">
                            <value name="condition">
                              <block type="compare">
                                <field name="op">1</field>
                                <value name="first">
                                  <block type="arithmetic">
                                    <field name="op">1</field>
                                    <value name="first">
                                      <block type="BUILTIN:TIME"/>
                                    </value>
                                    <value name="second">
                                      <block type="get">
                                        <field name="name">start</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                                <value name="second">
                                  <block type="integer">
                                    <field name="value">3000</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <next>
                              <block type="set">
                                <field name="name">activate_lights</field>
                                <value name="value">
                                  <block type="bool">
                                    <field name="value">0</field>
                                  </block>
                                </value>
                                <next>
                                  <block type="set">
                                    <field name="name">activate_motors</field>
                                    <value name="value">
                                      <block type="bool">
                                        <field name="value">0</field>
                                      </block>
                                    </value>
                                    <next>
                                      <block type="while">
                                        <value name="condition">
                                          <block type="condition">
                                            <field name="op">1</field>
                                            <value name="first">
                                              <block type="get">
                                                <field name="name">running_light</field>
                                              </block>
                                            </value>
                                            <value name="second">
                                              <block type="get">
                                                <field name="name">running_motor</field>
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
        </statement>
      </block>
      <!-- Main block -->
      <block type="main">
        <statement name="setup">
          <block type="set">
            <field name="name">sensor</field>
            <value name="value">
              <block type="ULTRASONIC:NEW_ULTRASONIC_SENSOR">
                <value name="0">
                  <block type="digital-pin">
                    <field name="value">2</field>
                  </block>
                </value>
                <value name="1">
                  <block type="digital-pin">
                    <field name="value">4</field>
                  </block>
                </value>
              </block>
            </value>
            <next>
              <block type="set">
                <field name="name">sound_index</field>
                <value name="value">
                  <block type="integer">
                    <field name="value">0</field>
                  </block>
                </value>
                <next>
                  <!-- Insert variable values here -->
                  <block type="set">
                    <field name="name">use_lights</field>
                    <value name="value">
                      <block type="bool">
                        <field name="value">0</field>
                      </block>
                    </value>
                    <next>
                      <block type="set">
                        <field name="name">use_sounds</field>
                        <value name="value">
                          <block type="bool">
                            <field name="value">0</field>
                          </block>
                        </value>
                        <next>
                          <block type="set">
                            <field name="name">use_motor</field>
                            <value name="value">
                              <block type="bool">
                                <field name="value">0</field>
                              </block>
                            </value>
                            <next>
                              <block type="set">
                                <field name="name">use_ultrasonic</field>
                                <value name="value">
                                  <block type="bool">
                                    <field name="value">0</field>
                                  </block>
                                </value>
                                <xsl:choose>
                                  <xsl:when test="block[@type='art_electric']/statement/block[@type='light_strip']">
                                    <next>
                                      <xsl:apply-templates select="block[@type='art_electric']/statement/block[@type='light_strip']"/>
                                    </next>
                                  </xsl:when>
                                  <xsl:otherwise>
                                    <xsl:choose>
                                      <xsl:when test="block[@type='art_electric']/statement/block[@type='sounds']">
                                        <next>
                                          <xsl:apply-templates select="block[@type='art_electric']/statement/block[@type='sounds']"/>
                                        </next>
                                      </xsl:when>
                                      <xsl:otherwise>
                                        <xsl:choose>
                                          <xsl:when test="block[@type='art_electric']/statement/block[@type='motor']">
                                            <next>
                                              <xsl:apply-templates select="block[@type='art_electric']/statement/block[@type='motor']"/>
                                            </next>
                                          </xsl:when>
                                          <xsl:otherwise>
                                            <xsl:choose>
                                              <xsl:when test="block[@type='art_electric']/statement/block[@type='sensor']">
                                                <next>
                                                  <xsl:apply-templates select="block[@type='art_electric']/statement/block[@type='sensor']"/>
                                                </next>
                                              </xsl:when>
                                            </xsl:choose>
                                          </xsl:otherwise>
                                        </xsl:choose>
                                      </xsl:otherwise>
                                    </xsl:choose>
                                  </xsl:otherwise>
                                </xsl:choose>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
              <!-- end of variables -->
            </next>
          </block>
        </statement>
        <statement name="loop">
          <block type="BUILTIN:DELAY">
            <value name="0">
              <block type="integer">
                <field name="value">1000</field>
              </block>
            </value>
            <next>
              <block type="if">
                <value name="condition">
                  <block type="not">
                    <value name="first">
                      <block type="get">
                        <field name="name">use_ultrasonic</field>
                      </block>
                    </value>
                  </block>
                </value>
                <statement name="then">
                  <block type="sub-call">
                    <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                    </mutation>
                    <field name="name">all</field>
                    <next>
                      <block type="while">
                        <value name="condition">
                          <block type="bool">
                            <field name="value">1</field>
                          </block>
                        </value>
                      </block>
                    </next>
                  </block>
                </statement>
                <next>
                  <block type="else">
                    <statement name="then">
                      <block type="while">
                        <value name="condition">
                          <block type="bool">
                            <field name="value">1</field>
                          </block>
                        </value>
                        <statement name="body">
                          <block type="if">
                            <value name="condition">
                              <block type="compare">
                                <field name="op">1</field>
                                <value name="first">
                                  <block type="ULTRASONIC:ULTRASONIC_DISTANCE_CM">
                                    <value name="0">
                                      <block type="get">
                                        <field name="name">sensor</field>
                                      </block>
                                    </value>
                                  </block>
                                </value>
                                <value name="second">
                                  <block type="get">
                                    <field name="name">sensor_distance</field>
                                  </block>
                                </value>
                              </block>
                            </value>
                            <statement name="then">
                              <block type="sub-call">
                                <mutation xmlns="http://www.w3.org/1999/xhtml" num_arguments="0">
                                </mutation>
                                <field name="name">all</field>
                              </block>
                            </statement>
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
    </xml>
  </xsl:template>
  <!-- Light blocks -->
  <xsl:template match="block[@type='light_strip']">
    <block type="set">
      <field name="name">lights_mode</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="field[@name='NAME']"/>
          </field>
        </block>
      </value>
      <next>
        <block type="set">
          <field name="name">lights_delay</field>
          <value name="value">
            <block type="integer">
              <field name="value">
                <xsl:value-of select="field[@name='delay']"/>
              </field>
            </block>
          </value>
          <next>
            <block type="set">
              <field name="name">use_lights</field>
              <value name="value">
                <block type="bool">
                  <field name="value">1</field>
                </block>
              </value>
              <next>
                <xsl:apply-templates select="value[@name='light 1']/block/field[@name='red']"/>
              </next>
            </block>
          </next>
        </block>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="value[@name='light 1']/block/field[@name='red']">
    <block type="set">
      <field name="name">light_1_red</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <next>
        <xsl:apply-templates select="../../../value[@name='light 1']/block/field[@name='green']"/>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="value[@name='light 1']/block/field[@name='green']">
    <block type="set">
      <field name="name">light_1_green</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <next>
        <xsl:apply-templates select="../../../value[@name='light 1']/block/field[@name='blue']"/>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="value[@name='light 1']/block/field[@name='blue']">
    <block type="set">
      <field name="name">light_1_blue</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <next>
        <xsl:apply-templates select="../../../value[@name='light 2']/block/field[@name='red']"/>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="value[@name='light 2']/block/field[@name='red']">
    <block type="set">
      <field name="name">light_2_red</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <next>
        <xsl:apply-templates select="../../../value[@name='light 2']/block/field[@name='green']"/>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="value[@name='light 2']/block/field[@name='green']">
    <block type="set">
      <field name="name">light_2_green</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <next>
        <xsl:apply-templates select="../../../value[@name='light 2']/block/field[@name='blue']"/>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="value[@name='light 2']/block/field[@name='blue']">
    <block type="set">
      <field name="name">light_2_blue</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <next>
        <xsl:apply-templates select="../../../value[@name='light 3']/block/field[@name='red']"/>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="value[@name='light 3']/block/field[@name='red']">
    <block type="set">
      <field name="name">light_3_red</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <next>
        <xsl:apply-templates select="../../../value[@name='light 3']/block/field[@name='green']"/>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="value[@name='light 3']/block/field[@name='green']">
    <block type="set">
      <field name="name">light_3_green</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <next>
        <xsl:apply-templates select="../../../value[@name='light 3']/block/field[@name='blue']"/>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="value[@name='light 3']/block/field[@name='blue']">
    <block type="set">
      <field name="name">light_3_blue</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <xsl:choose>
        <xsl:when test="/xml/block[@type='art_electric']/statement/block[@type='sounds']">
          <next>
            <xsl:apply-templates select="/xml/block[@type='art_electric']/statement/block[@type='sounds']"/>
          </next>
        </xsl:when>
        <xsl:otherwise>
          <xsl:choose>
            <xsl:when test="/xml/block[@type='art_electric']/statement/block[@type='motor']">
              <next>
                <xsl:apply-templates select="/xml/block[@type='art_electric']/statement/block[@type='motor']"/>
              </next>
            </xsl:when>
            <xsl:otherwise>
              <xsl:choose>
                <xsl:when test="/xml/block[@type='art_electric']/statement/block[@type='sensor']">
                  <next>
                    <xsl:apply-templates select="/xml/block[@type='art_electric']/statement/block[@type='sensor']"/>
                  </next>
                </xsl:when>
              </xsl:choose>
            </xsl:otherwise>
          </xsl:choose>
        </xsl:otherwise>
      </xsl:choose>
    </block>
  </xsl:template>
  <!-- sound blocks -->
  <xsl:template match="block[@type='sounds']">
    <block type="set">
      <field name="name">volume</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="field[@name='volume']"/>
          </field>
        </block>
      </value>
      <next>
        <block type="set">
          <field name="name">use_sounds</field>
          <value name="value">
            <block type="bool">
              <field name="value">1</field>
            </block>
          </value>
          <next>
            <block type="FILE:MOUNT_SD">
              <value name="0">
                <block type="digital-pin">
                  <field name="value">5</field>
                </block>
              </value>
              <next>
                <block type="TONES:SET_EFFECT_VALUE">
                  <value name="0">
                    <block type="TONES:MUSIC_EFFECT">
                      <field name="value">0</field>
                    </block>
                  </value>
                  <value name="1">
                    <block type="arithmetic">
                      <field name="op">3</field>
                      <value name="first">
                        <block type="arithmetic">
                          <field name="op">2</field>
                          <value name="first">
                            <block type="get">
                              <field name="name">volume</field>
                            </block>
                          </value>
                          <value name="second">
                            <block type="integer">
                              <field name="value">100</field>
                            </block>
                          </value>
                        </block>
                      </value>
                      <value name="second">
                        <block type="integer">
                          <field name="value">30</field>
                        </block>
                      </value>
                    </block>
                  </value>
                <next>
                  <xsl:apply-templates select="value[@name='sound 1']"/>
                </next>
              </block>
            </next>
            </block>
          </next>
        </block>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="value[@name='sound 1']/block/field">
    <block type="set">
      <field name="name">sound1</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <next>
        <xsl:apply-templates select="../../../value[@name='sound 2']"/>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="value[@name='sound 2']/block/field">
    <block type="set">
      <field name="name">sound2</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <next>
        <xsl:apply-templates select="../../../value[@name='sound 3']"/>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="value[@name='sound 3']/block/field">
    <block type="set">
      <field name="name">sound3</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <xsl:choose>
        <xsl:when test="/xml/block[@type='art_electric']/statement/block[@type='motor']">
          <next>
            <xsl:apply-templates select="/xml/block[@type='art_electric']/statement/block[@type='motor']"/>
          </next>
        </xsl:when>
        <xsl:otherwise>
          <xsl:choose>
            <xsl:when test="/xml/block[@type='art_electric']/statement/block[@type='sensor']">
              <next>
                <xsl:apply-templates select="/xml/block[@type='art_electric']/statement/block[@type='sensor']"/>
              </next>
            </xsl:when>
          </xsl:choose>
        </xsl:otherwise>
      </xsl:choose>
    </block>
  </xsl:template>
  <!-- motor blocks -->
  <xsl:template match="block[@type='motor']">
    <block type="set">
      <field name="name">use_motor</field>
      <value name="value">
        <block type="bool">
          <field name="value">1</field>
        </block>
      </value>
      <next>
        <xsl:apply-templates select="field[@name='s1']"/>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="field[@name='s1']">
    <block type="set">
      <field name="name">start_angle</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <next>
        <xsl:apply-templates select="../field[@name='s2']"/>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="field[@name='s2']">
    <block type="set">
      <field name="name">stop_angle</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <next>
        <xsl:apply-templates select="../field[@name='delay']"/>
      </next>
    </block>
  </xsl:template>
  <xsl:template match="field[@name='delay']">
    <block type="set">
      <field name="name">arm_delay</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="."/>
          </field>
        </block>
      </value>
      <xsl:choose>
        <xsl:when test="/xml/block[@type='art_electric']/statement/block[@type='sensor']">
          <next>
            <xsl:apply-templates select="/xml/block[@type='art_electric']/statement/block[@type='sensor']"/>
          </next>
        </xsl:when>
      </xsl:choose>
    </block>
  </xsl:template>
  <!-- sensor blocks -->
  <xsl:template match="block[@type='sensor']">
    <block type="set">
      <field name="name">sensor_distance</field>
      <value name="value">
        <block type="integer">
          <field name="value">
            <xsl:value-of select="field"/>
          </field>
        </block>
      </value>
      <next>
        <block type="set">
          <field name="name">use_ultrasonic</field>
          <value name="value">
            <block type="bool">
              <field name="value">1</field>
            </block>
          </value>
        </block>
      </next>
    </block>
  </xsl:template>
</xsl:stylesheet>
